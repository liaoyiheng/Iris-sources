/**
 * 4K 站「地址发布页」共享的纯解析 / 合并工具（不联网、不写盘）。
 *
 * 发布页有两种已实测形态，按站点适配器选择解析器，绝不把所有 HTML 泛化：
 *   - check.js：`const urlData = [{ url: 'https://www.教父.com' }, ...];`（guanying、qiwei）
 *   - 站点专用 HTML：
 *       panku  fb.pianku.online      页面内 `var lines = [{ urls: ['4k.pianku.online', ...] }]`（或渲染后的 go.php?url=base64）
 *       libvio ifabu.vip             `_BACKUP` 数组用 `xorDecode('数字串', _K)` 静态混淆；只取可用网址，忽略 _OFFICIAL 发布渠道
 *       duoduo tv.yydsys.top/index.php/label/web.html  MacCMS label 页「本站最新地址 / 域名列表」段落里的链接
 * 这里只读取静态文本/数字编码并解码，绝不执行发布页 JS。
 *
 * 产物有两处：
 *   seeds/4k-pan.json                    站点 domains / releasePage / updateSource（人读与构建 sites.json）
 *   seeds/remote/release-pages.json      最近一次刷新得到的发布页 hosts（build.mjs 生成 pools.json 时优先使用）
 */
import { domainToASCII } from "node:url";

/** 发布页为 check.js（urlData 数组）格式、已接入解析器的站点 key。 */
export const CHECKJS_RELEASE_SITES = Object.freeze(["guanying", "qiwei"]);

/** 去掉 origin 末尾斜杠，保持 pools.json / sites.json 既有格式。 */
export function stripTrailingSlashes(value) {
  return String(value ?? "").trim().replace(/\/+$/, "");
}

/** 校验并拆解 http(s) URL；只接受无凭据、主机可转 punycode 的地址。 */
function parseHttpUrl(raw) {
  const input = String(raw ?? "").trim();
  if (!input) return null;
  let u;
  try {
    u = new URL(input);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!u.hostname || u.username || u.password) return null;
  const ascii = domainToASCII(u.hostname).toLowerCase();
  if (!ascii || ascii.length > 253 || ascii.includes("..") || !/^[a-z0-9.-]+$/.test(ascii)) return null;
  return { u, ascii };
}

/**
 * 把一个发布页给出的地址归一成 `协议//punycode主机[:端口]/`（只保留 origin）。
 * 只接受 http(s)；带凭据、非 ASCII 转码失败、非法字符的一律返回 ""（由调用方跳过）。
 */
export function normalizeReleaseHost(raw) {
  const parsed = parseHttpUrl(raw);
  if (!parsed) return "";
  const { u, ascii } = parsed;
  const port = u.port ? `:${u.port}` : "";
  return `${u.protocol}//${ascii}${port}/`;
}

/**
 * 归一发布页 URL 本身：origin 末尾带 `/`；带路径的发布页（如 duoduo 的 MacCMS label 页）保留路径与查询串。
 * 例：https://www.教父.com → https://www.xn--wcv59z.com/；
 *     https://tv.yydsys.top/index.php/label/web.html → 原样保留。
 */
export function normalizeReleasePageUrl(raw) {
  const parsed = parseHttpUrl(raw);
  if (!parsed) return "";
  const { u, ascii } = parsed;
  const port = u.port ? `:${u.port}` : "";
  const pathname = u.pathname && u.pathname !== "/" ? u.pathname.replace(/\/+$/, "") || "/" : "/";
  return `${u.protocol}//${ascii}${port}${pathname}${u.search || ""}`;
}

function normalizeHostList(rawList) {
  const hosts = [];
  const seen = new Set();
  for (const raw of rawList) {
    const host = normalizeReleaseHost(raw);
    if (!host || seen.has(host)) continue;
    seen.add(host);
    hosts.push(host);
  }
  return hosts;
}

/**
 * 解析发布页 check.js 的 `urlData` 数组，返回去重后的 ASCII origin 列表（保持发布页顺序）。
 * 找不到 urlData、或一条可用地址都没有时抛错：调用方据此拒绝用空列表覆盖现有域名池。
 */
export function parseCheckJsHosts(source) {
  const text = String(source ?? "");
  const block = /const\s+urlData\s*=\s*\[([\s\S]*?)\]\s*;/m.exec(text);
  if (!block) throw new Error("发布页 check.js 未找到 urlData 数组");
  const raw = [];
  const rowRe = /\{\s*url\s*:\s*(['"])([^'"]+)\1\s*\}/g;
  for (const row of block[1].matchAll(rowRe)) raw.push(row[2]);
  const hosts = normalizeHostList(raw);
  if (hosts.length === 0) throw new Error("发布页 check.js 的 urlData 未包含可用域名");
  return hosts;
}

/**
 * 片库 panku 发布页（https://fb.pianku.online/）：静态 HTML 内 `var lines = [{ urls: [...] }]`。
 * 只读取 lines 里的 urls（主线路在前、备用线路在后）；若拿到的是渲染后 DOM，则回退解析 go.php?url=<base64> 或 .url-text。
 * 不是片库发布页 / 找不到线路数据时抛错，保留旧域名池。
 */
export function parsePankuReleaseHtml(source) {
  const text = String(source ?? "");
  if (!/片\s*库[\s\S]{0,160}发布页|id=["']cards["'][\s\S]*pianku/i.test(text)) {
    throw new Error("不是片库地址发布页（缺少片库/发布页标记）");
  }
  const raw = [];
  const linesBlock = /(?:var|let|const)\s+lines\s*=\s*\[([\s\S]*?)\]\s*;/m.exec(text);
  if (linesBlock) {
    for (const urls of linesBlock[1].matchAll(/urls\s*:\s*\[([^\]]*)\]/g)) {
      for (const item of urls[1].matchAll(/(['"])([^'"]+)\1/g)) raw.push(item[2]);
    }
  }
  if (raw.length === 0) {
    for (const m of text.matchAll(/go\.php\?url=([A-Za-z0-9+/=%_-]+)/g)) {
      try {
        const decoded = Buffer.from(decodeURIComponent(m[1]), "base64").toString("utf8").trim();
        if (/^https?:\/\//i.test(decoded)) raw.push(decoded);
      } catch {
        /* 单条非法链接忽略 */
      }
    }
  }
  if (raw.length === 0) {
    for (const m of text.matchAll(/<span[^>]*class=["'][^"']*url-text[^"']*["'][^>]*>([^<]+)<\/span>/gi)) raw.push(m[1].trim());
  }
  const candidates = raw
    .map((item) => String(item ?? "").trim())
    .map((item) => {
      if (/^https?:\/\//i.test(item)) return item;
      // lines/urls 里是裸主机名（可带端口）；伪协议/带路径的垃圾不补 https://，避免把 "javascript:..." 误当域名。
      return /^[a-z0-9.-]+(?::\d+)?$/i.test(item) ? `https://${item}` : "";
    })
    .filter(Boolean);
  const hosts = normalizeHostList(candidates);
  if (hosts.length === 0) throw new Error("片库发布页未解析出可用域名");
  return hosts;
}

function xorDecodeNumbers(encoded, key) {
  const nums = String(encoded)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
  if (!nums.length || nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    throw new Error("LIBVIO 发布页 XOR 数据非法");
  }
  return nums.map((n, i) => String.fromCharCode(n ^ key.charCodeAt(i % key.length))).join("");
}

/** LIBVIO 实际可达入口以 www 为准（页面写 libviohd.com / libvio.pw / libvio.to 时补 www；libvio.host、libviobd.com 保持无 www）。 */
function canonicalizeLibvioHost(raw) {
  const parsed = parseHttpUrl(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  if (!parsed) return "";
  const { u, ascii } = parsed;
  const hostname = ["libvio.to", "libvio.pw", "libviohd.com"].includes(ascii) ? `www.${ascii}` : ascii;
  const port = u.port ? `:${u.port}` : "";
  return `${u.protocol}//${hostname}${port}/`;
}

/**
 * LIBVIO 发布页（https://ifabu.vip/）：静态脚本里 `_K` 为 XOR key，`_BACKUP` 是「可用网址」，
 * 每条为 `xorDecode('数字串', _K)`；`_OFFICIAL` 是发布渠道（导航页/发布页，不是播放站），不解析。
 */
export function parseLibvioReleaseHtml(source) {
  const text = String(source ?? "");
  if (!/站点导航\s*·\s*发布页|LIBVIO/i.test(text)) throw new Error("不是 LIBVIO 地址发布页");
  const keyMatch = /(?:const|let|var)\s+_K\s*=\s*(['"])([^'"]+)\1/.exec(text);
  if (!keyMatch) throw new Error("LIBVIO 发布页缺少 XOR key");
  const block = /(?:const|let|var)\s+_BACKUP\s*=\s*\[([\s\S]*?)\]\s*;/.exec(text);
  if (!block) throw new Error("LIBVIO 发布页缺少 _BACKUP 可用网址列表");
  const hosts = [];
  const seen = new Set();
  for (const m of block[1].matchAll(/xorDecode\(\s*(['"])([\d,\s]+)\1\s*,\s*_K\s*\)/g)) {
    const decoded = xorDecodeNumbers(m[2], keyMatch[2]);
    const host = canonicalizeLibvioHost(decoded);
    if (!host || seen.has(host)) continue;
    seen.add(host);
    hosts.push(host);
  }
  if (hosts.length === 0) throw new Error("LIBVIO 发布页 _BACKUP 未包含可用域名");
  return hosts;
}

/**
 * 多多 duoduo 的 MacCMS label 地址发布页（https://tv.yydsys.top/index.php/label/web.html）：
 * 只取「本站最新地址 / 域名列表」段落（id="domain" 到其后第一个 </p>）里的 http(s) 链接。
 * 导航、推荐、页脚等其它链接一律不取；不是该发布页或列表为空时抛错。
 */
export function parseDuoduoLabelHtml(source) {
  const text = String(source ?? "");
  if (!/本站最新地址/.test(text) || !/id=["']domain["']/i.test(text)) {
    throw new Error("不是多多影音地址发布页（缺少 本站最新地址 / 域名列表 标记）");
  }
  const block = /id=["']domain["'][\s\S]*?<\/p>/i.exec(text);
  if (!block) throw new Error("多多影音发布页缺少域名列表段落");
  const raw = [];
  for (const m of block[0].matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) raw.push(m[1]);
  const hosts = normalizeHostList(raw);
  if (hosts.length === 0) throw new Error("多多影音发布页未列出可用域名");
  return hosts;
}

/**
 * 已接入发布页刷新的站点适配器：
 *   source         快照里记录的解析器类型
 *   resolveUrl     由 seeds.releasePage 得到实际抓取 URL（check.js 或 HTML 发布页本身）
 *   parse          纯文本解析器
 *   preserveHosts  发布页列表之外仍必须保留的现役入口（duoduo 的 tv.yydsys.top 不在列表里但正是发布页所在主站）
 */
const RELEASE_ADAPTERS = Object.freeze({
  guanying: Object.freeze({
    source: "checkjs",
    label: "check.js urlData",
    resolveUrl: (page) => new URL("check.js", page).href,
    parse: parseCheckJsHosts,
  }),
  qiwei: Object.freeze({
    source: "checkjs",
    label: "check.js urlData",
    resolveUrl: (page) => new URL("check.js", page).href,
    parse: parseCheckJsHosts,
  }),
  panku: Object.freeze({
    source: "panku-html",
    label: "片库发布页 HTML lines/urls",
    resolveUrl: (page) => page,
    parse: parsePankuReleaseHtml,
  }),
  libvio: Object.freeze({
    source: "libvio-html",
    label: "LIBVIO 发布页 HTML _BACKUP XOR",
    resolveUrl: (page) => page,
    parse: parseLibvioReleaseHtml,
  }),
  duoduo: Object.freeze({
    source: "duoduo-label",
    label: "多多影音 MacCMS label/web.html",
    resolveUrl: (page) => page,
    parse: parseDuoduoLabelHtml,
    preserveHosts: Object.freeze(["https://tv.yydsys.top/"]),
  }),
});

/** 所有已接入发布页解析器的站点 key（check.js + 站点专用 HTML）。 */
export const RELEASE_PAGE_SITES = Object.freeze(Object.keys(RELEASE_ADAPTERS));

function adapterOf(key) {
  if (!Object.prototype.hasOwnProperty.call(RELEASE_ADAPTERS, key)) {
    throw new Error(`站点 ${key} 不在已接入的发布页解析器列表（${RELEASE_PAGE_SITES.join(", ")}）`);
  }
  return RELEASE_ADAPTERS[key];
}

/** 供刷新脚本/测试查询某站适配器信息；未接入返回 null。 */
export function releaseAdapterFor(key) {
  if (!Object.prototype.hasOwnProperty.call(RELEASE_ADAPTERS, key)) return null;
  const adapter = RELEASE_ADAPTERS[key];
  return { key, source: adapter.source, label: adapter.label };
}

/** 由站点 key 与 seeds.releasePage 求实际抓取 URL（check.js 解析器拼 check.js；HTML 解析器抓发布页本身）。 */
export function releaseSourceUrl(key, releasePage) {
  const adapter = adapterOf(key);
  const page = normalizeReleasePageUrl(releasePage);
  if (!page) throw new Error(`发布页 URL 非法：${releasePage}`);
  return adapter.resolveUrl(page);
}

/**
 * 按站点适配器解析发布页文本并得到最终 hosts（规范化 ASCII origin、去重、保序；附加适配器 preserveHosts）。
 * 任何解析失败/空结果都抛错，调用方不得用空列表覆盖旧 domains。
 */
export function parseReleaseSourceHosts(key, source) {
  const adapter = adapterOf(key);
  const parsed = adapter.parse(source);
  const hosts = [];
  const seen = new Set();
  for (const raw of [...(adapter.preserveHosts ?? []), ...parsed]) {
    const host = normalizeReleaseHost(raw);
    if (!host || seen.has(host)) continue;
    seen.add(host);
    hosts.push(host);
  }
  if (hosts.length === 0) throw new Error(`站点 ${key} 发布页未解析出可用域名`);
  return hosts;
}

/** 从 seeds/remote/release-pages.json 取某站最近一次刷新的 hosts；没有/非法则空数组。 */
export function releaseHostsFor(remoteDoc, key) {
  const raw = remoteDoc && typeof remoteDoc === "object" ? remoteDoc.sites?.[key]?.hosts : undefined;
  if (!Array.isArray(raw)) return [];
  return normalizeHostList(raw);
}

/**
 * build.mjs 生成 pools.json 时选 hosts：
 *   1. release-pages.json 有该站记录 → 用发布页 hosts（source=releasePage）
 *   2. 否则沿用 config_site（不存在时按旧行为回落到 seeds 的 hosts；source 标签保持 remote:config_site）
 */
export function choosePoolHosts({ key, seedHosts, configHosts, releaseDoc }) {
  const release = releaseHostsFor(releaseDoc, key);
  if (release.length > 0) {
    return { source: "releasePage", hosts: release.map(stripTrailingSlashes) };
  }
  const fallback = Array.isArray(seedHosts) ? seedHosts : [];
  const base = Array.isArray(configHosts) ? configHosts : fallback;
  return {
    source: "remote:config_site",
    hosts: base.map((d) => String(d).replace(/\/+$/, "")),
  };
}

/**
 * 把发布页最新 hosts 写进 seeds 文档（返回新对象，不改入参）。
 * 只改目标站点的 domains / releasePage / updateSource，其它站点与字段原样保留。
 * releasePage 允许带路径（如 duoduo 的 /index.php/label/web.html），origin 发布页仍归一为末尾带 `/`。
 */
export function withReleaseHosts(seedDoc, key, hosts, releasePage) {
  if (!seedDoc || !Array.isArray(seedDoc.sites)) throw new Error("种子文档缺少 sites 数组");
  const index = seedDoc.sites.findIndex((s) => s && s.key === key);
  if (index < 0) throw new Error(`种子文档没有站点：${key}`);
  const normalized = [];
  const seen = new Set();
  for (const raw of Array.isArray(hosts) ? hosts : []) {
    const host = normalizeReleaseHost(raw);
    if (!host || seen.has(host)) continue;
    seen.add(host);
    normalized.push(host);
  }
  if (normalized.length === 0) throw new Error(`发布页 hosts 为空，拒绝更新 ${key}`);
  const page = normalizeReleasePageUrl(releasePage);
  if (!page) throw new Error(`发布页 URL 非法：${releasePage}`);
  const next = structuredClone(seedDoc);
  next.sites[index] = {
    ...next.sites[index],
    domains: normalized,
    releasePage: page,
    updateSource: "releasePage",
  };
  return next;
}
