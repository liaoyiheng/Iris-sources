/**
 * 源包侧 · 刷新 4K 站的「地址发布页」→ 回写域名池（可同时更新已发布 dist）。
 *
 * 发布页域名会轮换，config_site 公共池常常滞后（甚至缺发布页新列出的镜像）。
 * 本脚本按站点适配器抓取发布页（check.js 的 urlData / panku、libvio、duoduo 的站点专用 HTML 解析），
 * 把其中节点归一成 ASCII punycode origin 后写两处：
 *   seeds/4k-pan.json                 目标站点 domains / releasePage / updateSource=releasePage
 *   seeds/remote/release-pages.json   每站最近一次刷新结果；build.mjs 生成 pools.json 时优先用它
 *
 * 用法：
 *   node scripts/refresh-release.mjs                    刷新所有已接入且配置了 releasePage 的站点
 *   node scripts/refresh-release.mjs --dry              只抓取对比，不写盘（--dist 也不改 dist）
 *   node scripts/refresh-release.mjs --site guanying,qiwei,panku,libvio,duoduo
 *                                                       只刷新指定站点（逗号分隔可多个；缺省为全部已接入站点）
 *   node scripts/refresh-release.mjs --site guanying --dist dist
 *                                                       同时把新 hosts 应用到已发布 dist（pools/catalog/manifest/version），
 *                                                       供 VPS 每日 workflow 在探活前就地更新当前版本（无需重新 build）
 *
 * 网络（跨平台）：
 *   - Windows 默认：curl.exe --interface 192.168.3.4 --doh-url https://dns.alidns.com/dns-query（本机出网习惯）
 *   - Linux/VPS 默认：curl 直连，不加 --interface / --doh-url
 *   - IRIS_REFRESH_PROXY 非空 → 优先用 -x <proxy>（忽略网卡/DoH）
 *   - REFRESH_IFACE 显式指定网卡 → 用该网卡 + DoH；REFRESH_IFACE="" 强制不加网卡/DoH（纯直连）
 * 任一目标抓取/解析失败 → 非零退出且不写任何文件（保留上一次可用快照，dist 也不动）。
 * 带 --dist 时顺序：先全部抓取解析成功 → applyReleaseHostsToDist(dist, nextRemote) → 再写 seeds/快照；
 * dist 应用失败同样非零退出且 seeds 不写。
 */
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import {
  RELEASE_PAGE_SITES,
  normalizeReleasePageUrl,
  parseReleaseSourceHosts,
  releaseAdapterFor,
  releaseSourceUrl,
  stripTrailingSlashes,
  withReleaseHosts,
} from "./release-pages.mjs";
import { applyReleaseHostsToDist } from "./release-dist.mjs";

const run = promisify(execFile);
const ROOT = process.cwd();
const SEEDS_PATH = path.join(ROOT, "seeds", "4k-pan.json");
const REMOTE_DIR = path.join(ROOT, "seeds", "remote");
const PAGES_PATH = path.join(REMOTE_DIR, "release-pages.json");
const DEFAULT_WIN_IFACE = "192.168.3.4";
const DOH_URL = "https://dns.alidns.com/dns-query";
export const REFRESH_UA = "Mozilla/5.0 (Linux; Android 15; V2344A) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36";
export const DEFAULT_CURL_TIMEOUT_SEC = 25;

/**
 * 解析本次 curl 的网络策略（纯函数，不读 process.* 默认值以外的东西，便于单测）：
 *   proxy 优先（IRIS_REFRESH_PROXY）；否则 iface 非空时加 --interface + DoH；否则 plain 直连。
 * REFRESH_IFACE 显式给出（含空字符串）时覆盖平台默认；未给出时 win32 默认 192.168.3.4，其它平台不加网卡。
 */
export function resolveCurlNetwork(env = process.env, platform = process.platform) {
  const proxy = String(env.IRIS_REFRESH_PROXY ?? "").trim();
  if (proxy) return { mode: "proxy", proxy, iface: "", doh: "" };
  const platformDefault = platform === "win32" ? DEFAULT_WIN_IFACE : "";
  const rawIface = env.REFRESH_IFACE === undefined || env.REFRESH_IFACE === null ? platformDefault : env.REFRESH_IFACE;
  const iface = String(rawIface).trim();
  if (!iface) return { mode: "plain", proxy: "", iface: "", doh: "" };
  return { mode: "iface", proxy: "", iface, doh: DOH_URL };
}

/** 构造一次 curl 调用（纯函数）：命令名、参数数组与所选网络策略。 */
export function buildCurlInvocation({
  url,
  env = process.env,
  platform = process.platform,
  timeoutSec = DEFAULT_CURL_TIMEOUT_SEC,
  userAgent = REFRESH_UA,
} = {}) {
  if (!url) throw new Error("buildCurlInvocation 缺少 url");
  const network = resolveCurlNetwork(env, platform);
  const command = platform === "win32" ? "curl.exe" : "curl";
  const args = [];
  if (network.mode === "proxy") args.push("-x", network.proxy);
  else if (network.mode === "iface") args.push("--interface", network.iface, "--doh-url", network.doh);
  args.push("-fsSL", "--compressed", "-A", userAgent, "-m", String(timeoutSec), String(url));
  return { command, args, network };
}

async function curlText(url, timeoutSec = DEFAULT_CURL_TIMEOUT_SEC) {
  const { command, args } = buildCurlInvocation({ url, timeoutSec });
  const { stdout } = await run(command, args, { maxBuffer: 32 * 1024 * 1024, encoding: "utf8" });
  return String(stdout ?? "");
}

function writeAtomic(file, text) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, text, "utf8");
  fs.renameSync(tmp, file);
}

/** 解析命令行：--dry；--site a,b；--dist <dir>（带了 flag 却没有值直接报错）。 */
export function parseRefreshArgs(argv = process.argv.slice(2)) {
  const valueOf = (flag) => {
    const index = argv.indexOf(flag);
    if (index < 0) return "";
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`${flag} 缺少参数`);
    return value;
  };
  return {
    dry: argv.includes("--dry"),
    site: valueOf("--site"),
    dist: valueOf("--dist"),
  };
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseRefreshArgs(argv);
  const seeds = JSON.parse(fs.readFileSync(SEEDS_PATH, "utf8"));
  if (!Array.isArray(seeds.sites)) throw new Error("seeds/4k-pan.json 缺少 sites 数组");

  let remote = { sites: {} };
  if (fs.existsSync(PAGES_PATH)) {
    remote = JSON.parse(fs.readFileSync(PAGES_PATH, "utf8"));
    if (!remote || typeof remote !== "object" || typeof remote.sites !== "object" || remote.sites === null) {
      throw new Error("seeds/remote/release-pages.json 结构非法（缺少 sites 对象）");
    }
  }

  const requested = opts.site
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const key of requested) {
    if (!RELEASE_PAGE_SITES.includes(key)) {
      throw new Error(`站点 ${key} 不在已接入的发布页解析器列表（${RELEASE_PAGE_SITES.join(", ")}）`);
    }
  }
  const targets = seeds.sites.filter((s) => {
    if (!s || !s.releasePage || !RELEASE_PAGE_SITES.includes(s.key)) return false;
    return requested.length === 0 || requested.includes(s.key);
  });
  if (targets.length === 0) throw new Error("没有可刷新的发布页站点（检查 releasePage 与 --site）");
  for (const key of requested) {
    if (!targets.some((s) => s.key === key)) throw new Error(`站点 ${key} 未配置 releasePage 或不在 seeds/4k-pan.json`);
  }

  const now = new Date().toISOString();
  let nextSeeds = seeds;
  // 保留快照里的其它顶层元数据（如 tier2 的「只标注不刷新」记录），只更新 4K sites 与 updatedAt。
  const nextRemote = { ...remote, updatedAt: now, sites: { ...remote.sites } };
  const summary = [];

  for (const site of targets) {
    const adapter = releaseAdapterFor(site.key);
    const page = normalizeReleasePageUrl(site.releasePage);
    if (!page) throw new Error(`站点 ${site.key} 的 releasePage 非法：${site.releasePage}`);
    const sourceUrl = releaseSourceUrl(site.key, page);
    console.log(`[refresh-release] ${site.key}: 发布页 ${page} → ${sourceUrl}（${adapter.source}）`);
    const body = await curlText(sourceUrl);
    const hosts = parseReleaseSourceHosts(site.key, body);
    const before = (Array.isArray(site.domains) ? site.domains : []).map((h) => stripTrailingSlashes(h).toLowerCase());
    const after = hosts.map((h) => stripTrailingSlashes(h).toLowerCase());
    const added = after.filter((h) => !before.includes(h));
    const removed = before.filter((h) => !after.includes(h));
    console.log(
      `    hosts ${before.length}→${after.length}，新增 ${added.length}${added.length ? "：" + added.join(", ") : ""}，` +
        `移除 ${removed.length}${removed.length ? "：" + removed.join(", ") : ""}`,
    );
    nextSeeds = withReleaseHosts(nextSeeds, site.key, hosts, page);
    nextRemote.sites[site.key] = { releasePage: page, scriptUrl: sourceUrl, source: adapter.source, hosts, fetchedAt: now };
    summary.push({ key: site.key, hosts: after.length, added, removed });
  }

  if (opts.dry) {
    if (opts.dist) {
      console.log(
        `[refresh-release] --dry：--dist ${opts.dist} 时将会更新 dist 中的池：${summary.map((s) => s.key).join(", ")}（未写盘、未改 dist）`,
      );
    }
    console.log("[refresh-release] --dry 结束，未写盘");
    return;
  }

  // 顺序：先应用 dist（内部先全部校验再原子写），再写 seeds/快照。dist 失败则 seeds 不动。
  if (opts.dist) {
    const distDir = path.resolve(opts.dist);
    const applied = applyReleaseHostsToDist(distDir, nextRemote);
    const detail = applied.changed
      ? `已更新：${applied.changedKeys.join(", ") || "无"}`
      : `无需改动：${applied.keys.join(", ") || "无"}`;
    const skipped = applied.skipped.length ? `；跳过不在当前 dist 池中的站：${applied.skipped.join(", ")}` : "";
    console.log(`[refresh-release] dist ${path.relative(ROOT, distDir) || "."} ${detail}${skipped}`);
  }

  fs.mkdirSync(REMOTE_DIR, { recursive: true });
  writeAtomic(SEEDS_PATH, JSON.stringify(nextSeeds, null, 2) + "\n");
  writeAtomic(PAGES_PATH, JSON.stringify(nextRemote, null, 2) + "\n");
  console.log(`[refresh-release] 已写入 ${path.relative(ROOT, SEEDS_PATH)} 与 ${path.relative(ROOT, PAGES_PATH)}（${summary.length} 站）`);
}

const isMain = (() => {
  try {
    return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();

if (isMain) {
  main().catch((error) => {
    console.error("[refresh-release] 失败：" + (error?.message ?? error));
    process.exit(1);
  });
}
