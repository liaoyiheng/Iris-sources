#!/usr/bin/env node
/**
 * CI 发布脚本（GitHub Actions self-hosted runner 专用，不依赖 git fetch / git push 到 github.com）。
 *
 * 背景：VPS → github.com:443 的 git 链路经常建连后挂起/低速/超时（actions/checkout 的 fetch 与 git push 都会失败），
 * 但 api.github.com 与 codeload.github.com 稳定可达。workflow 用 codeload tarball 解出发布树，探活后调用本脚本，
 * 通过 GitHub REST API（Git Data API）把工作区全部文件同步为 main 上的一个新 commit：
 *   GET  ref → GET commit → GET tree(recursive) → 计算增/改/删 → POST blobs → POST tree(base_tree)
 *   → POST commits(parent=远端当前 commit) → PATCH ref(force=false，仅允许 fast-forward) → GET ref 校验
 *
 * 用法：
 *   node scripts/ci-publish-api.mjs --dir <workspace> [--branch main] [--repo owner/name] [--dry]
 * 令牌：环境变量 GH_TOKEN 或 GITHUB_TOKEN（需要 contents:write）；--repo 默认 GITHUB_REPOSITORY。
 * 无改动时输出 `no changes to publish` 并以 0 退出；任何 API/校验失败均为非零退出。
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_API_BASE = "https://api.github.com";
const SKIP_DIRS = new Set([".git", "node_modules"]);
const MAX_API_TIMEOUT_MS = 120_000;

/** git 的 blob object id：sha1("blob <byteLen>\0" + bytes) */
export function gitBlobSha(buffer) {
  return crypto.createHash("sha1").update(`blob ${buffer.length}\0`).update(buffer).digest("hex");
}

/** 递归收集工作区普通文件（相对路径统一用 /，按路径排序，跳过 .git 与 node_modules） */
export function collectWorkspaceFiles(root) {
  const out = [];
  const walk = (dir, relDir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const ent of entries) {
      const rel = relDir ? `${relDir}/${ent.name}` : ent.name;
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (SKIP_DIRS.has(ent.name)) continue;
        walk(abs, rel);
      } else if (ent.isFile()) {
        const buffer = fs.readFileSync(abs);
        out.push({ path: rel, buffer, sha: gitBlobSha(buffer) });
      }
    }
  };
  walk(path.resolve(root), "");
  out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return out;
}

/**
 * 计算工作区相对远端 tree 的变更。
 * remoteBlobs: Map<path, {sha: string, mode?: string}>
 */
export function planTreeChanges(localFiles, remoteBlobs) {
  const localMap = new Map(localFiles.map((f) => [f.path, f]));
  const added = [];
  const modified = [];
  const deleted = [];
  const upserts = [];
  for (const f of localFiles) {
    const remote = remoteBlobs.get(f.path);
    if (!remote) {
      added.push(f.path);
      upserts.push(f);
    } else if (remote.sha !== f.sha) {
      modified.push(f.path);
      upserts.push(f);
    }
  }
  for (const p of remoteBlobs.keys()) {
    if (!localMap.has(p)) deleted.push(p);
  }
  deleted.sort();
  const changes = [...added, ...modified, ...deleted];
  return { added, modified, deleted, upserts, changes };
}

/** 与历史 bot commit 一致的提交说明：health: <version> sites=<sitesVersion> ok=<ok>/<total> [skip ci] */
export function buildHealthCommitMessage(versionDoc) {
  const v = versionDoc?.version ?? "unknown";
  const sv = versionDoc?.sitesVersion ?? "";
  const ok = versionDoc?.health?.ok ?? "?";
  const total = versionDoc?.health?.total ?? "?";
  return `health: ${v} sites=${sv} ok=${ok}/${total} [skip ci]`;
}

function readVersionDoc(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "dist", "version.json"), "utf8"));
  } catch {
    return null;
  }
}

export function resolveApiTimeoutMs(env = process.env) {
  const configured = Number(env.IRIS_CI_API_TIMEOUT_MS);
  if (!Number.isFinite(configured) || configured <= 0) return 30_000;
  return Math.min(MAX_API_TIMEOUT_MS, Math.max(1, Math.floor(configured)));
}

function makeApi({ apiBaseUrl, token, fetchImpl, timeoutMs }) {
  const maxAttempts = 3;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  return async function api(method, urlPath, body) {
    let lastError = null;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "irisoptic-ci-publish",
      };
      if (body !== undefined) headers["Content-Type"] = "application/json";
      let res;
      let text = "";
      try {
        res = await fetchImpl(`${apiBaseUrl}${urlPath}`, {
          method,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
        text = await res.text();
      } catch (err) {
        lastError = err;
      } finally {
        clearTimeout(timer);
      }
      if (!res) {
        // 网络错误/超时 abort：轻量重试（单次 GitHub API 调用的瞬时断连）
        if (attempt + 1 < maxAttempts) {
          await sleep(300 * (attempt + 1));
          continue;
        }
        throw lastError instanceof Error ? lastError : new Error(String(lastError ?? "GitHub API 网络错误"));
      }
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (!res.ok) {
        const detail = String(json?.message ?? json?.documentation_url ?? text ?? "").slice(0, 300);
        const err = new Error(`GitHub API ${method} ${urlPath} 失败 HTTP ${res.status}: ${detail}`);
        const retryable = res.status === 408 || res.status === 429 || res.status >= 500;
        if (retryable && attempt + 1 < maxAttempts) {
          lastError = err;
          await sleep(300 * (attempt + 1));
          continue;
        }
        throw err;
      }
      return json;
    }
    throw lastError instanceof Error ? lastError : new Error("GitHub API 请求失败");
  };
}

/**
 * 主流程：通过 GitHub REST API 把工作区文件同步为一个新 commit 并 fast-forward 更新 branch。
 * 导出供测试注入 fetchImpl / apiBaseUrl / now。
 */
export async function publishViaApi(options) {
  const {
    repo,
    branch = "main",
    dir,
    token,
    apiBaseUrl = process.env.GITHUB_API_URL || DEFAULT_API_BASE,
    fetchImpl = globalThis.fetch,
    dry = false,
    timeoutMs = resolveApiTimeoutMs(),
    now = () => new Date(),
    log = console.log,
  } = options ?? {};
  if (!repo || !/^[^/\s]+\/[^/\s]+$/.test(repo)) throw new Error("repo 必须为 owner/name（或设置 GITHUB_REPOSITORY）");
  if (!dir) throw new Error("缺少 --dir 工作区目录");
  if (!token) throw new Error("缺少 GH_TOKEN / GITHUB_TOKEN（需要 contents:write）");
  if (typeof fetchImpl !== "function") throw new Error("当前 Node 不支持 fetch");
  const api = makeApi({ apiBaseUrl, token, fetchImpl, timeoutMs });
  const slash = (p) => `/repos/${repo}${p}`;
  const refPath = slash(`/git/ref/heads/${encodeURIComponent(branch)}`);

  const root = path.resolve(dir);
  const localFiles = collectWorkspaceFiles(root);
  if (!fs.existsSync(path.join(root, "dist", "version.json"))) throw new Error(`工作区缺少 dist/version.json: ${root}`);

  const ref = await api("GET", refPath);
  const baseCommitSha = ref?.object?.sha;
  if (!/^[0-9a-f]{40,64}$/i.test(baseCommitSha ?? "")) throw new Error("无法读取远端分支 ref sha（branch 不存在或无权限？）");

  const baseCommit = await api("GET", slash(`/git/commits/${baseCommitSha}`));
  const baseTreeSha = baseCommit?.tree?.sha;
  if (!/^[0-9a-f]{40,64}$/i.test(baseTreeSha ?? "")) throw new Error("无法读取远端 commit tree sha");

  const remoteTree = await api("GET", slash(`/git/trees/${baseTreeSha}?recursive=1`));
  if (remoteTree?.truncated) throw new Error("远端 tree 响应被截断（truncated=true），拒绝在未知基线上提交");
  const remoteBlobs = new Map();
  for (const ent of remoteTree?.tree ?? []) {
    if (ent && ent.type === "blob" && typeof ent.path === "string" && typeof ent.sha === "string") {
      remoteBlobs.set(ent.path, { sha: ent.sha, mode: ent.mode || "100644" });
    }
  }

  const plan = planTreeChanges(localFiles, remoteBlobs);
  if (plan.changes.length === 0) {
    log(`[ci-publish] no changes to publish (remote=${String(baseCommitSha).slice(0, 8)} tree=${String(baseTreeSha).slice(0, 8)})`);
    return { noop: true, commit: baseCommitSha, tree: baseTreeSha, plan };
  }
  const summary = [...plan.added.map((p) => `+${p}`), ...plan.modified.map((p) => `~${p}`), ...plan.deleted.map((p) => `-${p}`)].join(", ");
  log(`[ci-publish] changes: +${plan.added.length} ~${plan.modified.length} -${plan.deleted.length}: ${summary}`);
  if (dry) return { dry: true, commit: baseCommitSha, tree: baseTreeSha, plan };

  const treeEntries = [];
  for (const f of plan.upserts) {
    const blob = await api("POST", slash("/git/blobs"), { content: f.buffer.toString("base64"), encoding: "base64" });
    if (!/^[0-9a-f]{40,64}$/i.test(blob?.sha ?? "")) throw new Error(`创建 blob 失败: ${f.path}`);
    treeEntries.push({ path: f.path, mode: remoteBlobs.get(f.path)?.mode || "100644", type: "blob", sha: blob.sha });
  }
  for (const p of plan.deleted) {
    treeEntries.push({ path: p, mode: remoteBlobs.get(p)?.mode || "100644", type: "blob", sha: null });
  }

  const newTree = await api("POST", slash("/git/trees"), { base_tree: baseTreeSha, tree: treeEntries });
  if (!/^[0-9a-f]{40,64}$/i.test(newTree?.sha ?? "")) throw new Error("创建 tree 失败");

  const message = buildHealthCommitMessage(readVersionDoc(root));
  const date = now().toISOString();
  const identity = { name: "Irisoptic Bot", email: "bot@irisoptic.local", date };
  const newCommit = await api("POST", slash("/git/commits"), {
    message,
    tree: newTree.sha,
    parents: [baseCommitSha],
    author: identity,
    committer: identity,
  });
  if (!/^[0-9a-f]{40,64}$/i.test(newCommit?.sha ?? "")) throw new Error("创建 commit 失败");

  // 仅 fast-forward：force=false；并发/基线变化时 GitHub 会拒绝而非覆盖远端历史。
  await api("PATCH", slash(`/git/refs/heads/${encodeURIComponent(branch)}`), { sha: newCommit.sha, force: false });

  // 回读确认远端 ref 真的指向新 commit。
  const after = await api("GET", refPath);
  if (after?.object?.sha !== newCommit.sha) {
    throw new Error(`ref 更新后校验失败：remote=${String(after?.object?.sha).slice(0, 12)} new=${String(newCommit.sha).slice(0, 12)}`);
  }
  log(
    `[ci-publish] published commit=${String(newCommit.sha).slice(0, 8)} tree=${String(newTree.sha).slice(0, 8)} branch=${branch} files=${localFiles.length} changes=${plan.changes.length} msg="${message}"`,
  );
  return { noop: false, commit: newCommit.sha, tree: newTree.sha, message, plan };
}

function parseArgs(argv) {
  const out = { dir: process.cwd(), branch: "main", repo: process.env.GITHUB_REPOSITORY || "", dry: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir" && argv[i + 1]) out.dir = argv[++i];
    else if (a === "--branch" && argv[i + 1]) out.branch = argv[++i];
    else if (a === "--repo" && argv[i + 1]) out.repo = argv[++i];
    else if (a === "--dry") out.dry = true;
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const token = String(process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "").trim();
  const result = await publishViaApi({
    repo: args.repo,
    branch: args.branch,
    dir: args.dir,
    token,
    dry: args.dry,
  });
  if (result.noop || result.dry) process.exitCode = 0;
}

const isCli = (() => {
  try {
    return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();
if (isCli) {
  main().catch((error) => {
    console.error(`[ci-publish] 发布失败：${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
