/**
 * 把发布页快照（seeds/remote/release-pages.json 的结构）应用到「已发布的 dist」。
 *
 * VPS 上的每日 workflow 只拿到发布树（dist + 少量 scripts/seeds），没有 src/ 与 esbuild，无法重新 build；
 * 但发布页轮换后必须让客户端尽快拿到新域名池。本模块直接改当前已发布版本：
 *
 *   dist/<version>/pools.json   目标池 hosts = 发布页 hosts（去尾斜杠），source = "releasePage"
 *   dist/catalog.json          同 key 站点条目的 hosts 同步（health-probe --apply 用它重建 sites.json 与探活目标）
 *   dist/manifest.json         pools 的 size/md5/sha256 按新 pools.json 重算；updatedAt = now
 *   dist/version.json          files 中 "<version>/pools.json" 行重算摘要（manifest.json 行也重算，因为 manifest 被改写）；
 *                              已有 updatedAt 字段时刷新，不改 version / sitesVersion
 *
 * 不改 sites.json / health.json：随后 health-probe --apply 会从改过的 catalog 重建 sites.json，并重算
 * manifest.sitesConfig 与 version.files 全部行（pools 行按磁盘新文件重算，保留本模块写入的摘要）。
 *
 * 纯 Node ESM（node:fs / node:crypto / node:path），无第三方依赖、无 TypeScript，可随发布树直接运行。
 * 约束：
 *   - 先读入并校验全部文件、在内存中算好新内容与摘要，之后才写盘；任何缺文件/JSON 损坏/结构不符都在写盘前抛错。
 *   - 写盘用同目录临时文件 + rename 原子替换；staging 失败不会留下半成品。
 *   - 幂等：pools 的 hosts/source 与 catalog 的 hosts 都已一致时不改写任何文件（manifest/version 时间戳也不动）。
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { releaseHostsFor, stripTrailingSlashes } from "./release-pages.mjs";

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readJsonFile(file, label) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (error) {
    throw new Error(`${label} 不存在或无法读取: ${file}（${error?.code ?? error?.message ?? error}）`);
  }
  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (error) {
    throw new Error(`${label} JSON 损坏: ${file}: ${error?.message ?? error}`);
  }
  if (!isPlainObject(doc)) throw new Error(`${label} 不是 JSON 对象: ${file}`);
  return doc;
}

function digestsOfText(text) {
  const buffer = Buffer.from(text, "utf8");
  return {
    size: buffer.length,
    md5: crypto.createHash("md5").update(buffer).digest("hex"),
    sha256: crypto.createHash("sha256").update(buffer).digest("hex"),
  };
}

function serialize(doc, indent) {
  return JSON.stringify(doc, null, indent) + "\n";
}

function sameStringList(a, b) {
  return Array.isArray(a) && a.length === b.length && a.every((value, index) => value === b[index]);
}

/** 先把所有新内容写进同目录临时文件，再逐个 rename 替换；失败时清理尚未 rename 的临时文件。 */
function writeAllAtomic(entries) {
  const staged = [];
  try {
    for (const { file, text } of entries) {
      const tmp = `${file}.tmp-${process.pid}-${crypto.randomBytes(4).toString("hex")}`;
      fs.writeFileSync(tmp, text, "utf8");
      staged.push({ tmp, file });
    }
    for (const { tmp, file } of staged) fs.renameSync(tmp, file);
  } finally {
    for (const { tmp } of staged) {
      try {
        fs.rmSync(tmp, { force: true });
      } catch {
        /* rename 成功后临时文件已不存在；清理失败不覆盖主流程结果 */
      }
    }
  }
}

/**
 * 把发布页快照应用到已发布 dist。
 *
 * @param {string} distDir dist 根目录（含 manifest.json / catalog.json / version.json）
 * @param {{ sites?: Record<string, any> }} releaseDoc 发布页快照（seeds/remote/release-pages.json 结构）
 * @param {{ now?: Date | string }} [opts]
 * @returns {{ changed: boolean, keys: string[], changedKeys: string[], skipped: string[], version: string }}
 *   keys: 成功匹配到 pools/catalog 的目标 key；changedKeys: 本次真正改写的 key；
 *   skipped: 发布页快照里 hosts 为空/非法、或 pools.json 中不存在的 key。
 */
export function applyReleaseHostsToDist(distDir, releaseDoc, opts = {}) {
  if (typeof distDir !== "string" || !distDir.trim()) throw new Error("applyReleaseHostsToDist 缺少 distDir");
  const dir = path.resolve(distDir);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`dist 目录不存在: ${dir}`);
  if (!isPlainObject(releaseDoc) || !isPlainObject(releaseDoc.sites)) {
    throw new Error("发布页快照结构非法（缺少 sites 对象）");
  }
  const nowDate = opts.now instanceof Date ? opts.now : opts.now !== undefined ? new Date(opts.now) : new Date();
  if (Number.isNaN(nowDate.getTime())) throw new Error(`applyReleaseHostsToDist 的 now 非法: ${String(opts.now)}`);
  const now = nowDate.toISOString();

  // ── ① 读入并校验结构与版本绑定（全部在写盘前完成） ──
  const manifest = readJsonFile(path.join(dir, "manifest.json"), "manifest.json");
  const catalog = readJsonFile(path.join(dir, "catalog.json"), "catalog.json");
  const versionDoc = readJsonFile(path.join(dir, "version.json"), "version.json");

  const version = manifest.version;
  if (typeof version !== "string" || !version.trim()) throw new Error("manifest.json 缺少 version");
  if (version.includes("/") || version.includes("\\") || version.includes("..")) {
    throw new Error(`manifest.version 非法: ${version}`);
  }
  if (catalog.version !== version) {
    throw new Error(`catalog.json version=${String(catalog.version)} 与 manifest.json version=${version} 不一致，拒绝写入`);
  }
  if (versionDoc.version !== version) {
    throw new Error(`version.json version=${String(versionDoc.version)} 与 manifest.json version=${version} 不一致，拒绝写入`);
  }
  if (!Array.isArray(catalog.sites)) throw new Error("catalog.json 缺少 sites 数组");
  if (!isPlainObject(manifest.pools)) throw new Error("manifest.json 缺少 pools 摘要对象");
  if (!Array.isArray(versionDoc.files)) throw new Error("version.json 缺少 files 数组");

  const poolsRel = `${version}/pools.json`;
  const poolsPath = path.join(dir, version, "pools.json");
  const poolsDoc = readJsonFile(poolsPath, poolsRel);
  if (!isPlainObject(poolsDoc.pools)) throw new Error(`${poolsRel} 缺少 pools 对象`);

  // ── ② 在内存中计算目标池与 catalog ──
  const nextPools = { ...poolsDoc, pools: { ...poolsDoc.pools } };
  let nextCatalogSites = catalog.sites;
  let catalogTouched = false;
  let poolsTouched = false;
  const keys = [];
  const changedKeys = [];
  const skipped = [];

  for (const key of Object.keys(releaseDoc.sites)) {
    const hosts = releaseHostsFor(releaseDoc, key).map(stripTrailingSlashes);
    if (hosts.length === 0) {
      skipped.push(key);
      continue;
    }
    if (!Object.prototype.hasOwnProperty.call(nextPools.pools, key)) {
      // 不是当前 dist 的池（例如快照里别站/已下线的站）：记录跳过，不新增池。
      skipped.push(key);
      continue;
    }
    const pool = nextPools.pools[key];
    if (!isPlainObject(pool)) throw new Error(`${poolsRel} 的 pools.${key} 不是对象`);

    const catalogIndexes = [];
    for (let i = 0; i < catalog.sites.length; i += 1) {
      const site = catalog.sites[i];
      if (isPlainObject(site) && site.key === key) catalogIndexes.push(i);
    }
    if (catalogIndexes.length === 0) throw new Error(`catalog.json 缺少 pools 中存在的站点: ${key}`);
    if (catalogIndexes.length > 1) throw new Error(`catalog.json 中站点 key 重复: ${key}`);
    const site = catalog.sites[catalogIndexes[0]];
    if (!isPlainObject(site)) throw new Error(`catalog.json 中站点不是对象: ${key}`);

    let keyChanged = false;
    if (pool.source !== "releasePage" || !sameStringList(pool.hosts, hosts)) {
      nextPools.pools[key] = { ...pool, source: "releasePage", hosts: [...hosts] };
      poolsTouched = true;
      keyChanged = true;
    }
    if (!sameStringList(site.hosts, hosts)) {
      if (!catalogTouched) {
        nextCatalogSites = catalog.sites.slice();
        catalogTouched = true;
      }
      nextCatalogSites[catalogIndexes[0]] = { ...site, hosts: [...hosts] };
      keyChanged = true;
    }
    keys.push(key);
    if (keyChanged) changedKeys.push(key);
  }

  if (!poolsTouched && !catalogTouched) {
    // 幂等：hosts/source 全部一致，一个字节都不改（含 manifest/version 时间戳）。
    return { changed: false, keys, changedKeys: [], skipped, version };
  }

  // ── ③ 生成新文件内容与摘要；任何结构问题在这里抛错，尚未写盘 ──
  const newPoolsText = serialize(nextPools, 1);
  const poolsDigests = digestsOfText(newPoolsText);

  const nextManifest = {
    ...manifest,
    pools: { ...manifest.pools, ...poolsDigests },
    updatedAt: now,
  };
  const newManifestText = serialize(nextManifest, 2);
  const manifestDigests = digestsOfText(newManifestText);

  let sawPoolsRow = false;
  const nextFiles = versionDoc.files.map((row) => {
    if (!isPlainObject(row) || typeof row.name !== "string" || !row.name) {
      throw new Error("version.json.files 含无效条目");
    }
    if (row.name === poolsRel) {
      sawPoolsRow = true;
      return { ...row, ...poolsDigests };
    }
    if (row.name === "manifest.json") return { ...row, ...manifestDigests };
    return row;
  });
  if (!sawPoolsRow) throw new Error(`version.json.files 缺少 ${poolsRel} 行，拒绝写入`);

  const nextVersion = { ...versionDoc, files: nextFiles };
  if (Object.prototype.hasOwnProperty.call(versionDoc, "updatedAt")) nextVersion.updatedAt = now;
  const newVersionText = serialize(nextVersion, 2);

  const entries = [
    { file: poolsPath, text: newPoolsText },
    ...(catalogTouched ? [{ file: path.join(dir, "catalog.json"), text: serialize({ ...catalog, sites: nextCatalogSites }, 1) }] : []),
    { file: path.join(dir, "manifest.json"), text: newManifestText },
    { file: path.join(dir, "version.json"), text: newVersionText },
  ];

  // ── ④ 全部校验/计算完成，原子替换写入 ──
  writeAllAtomic(entries);
  return { changed: true, keys, changedKeys, skipped, version };
}
