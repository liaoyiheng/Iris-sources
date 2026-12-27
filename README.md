# Irisoptic Sources

Irisoptic 客户端的**站点源包**：纯静态 JS 包（ES2020 IIFE），客户端在宿主里执行，
通过 `globalThis.irisHost` 与宿主交互。客户端比对 md5 增量更新。

**当前阶段（2026-12-15 起）**：保留已发布的包（`dist/`）供客户端测试；
之后按四类站点自建——**4K 网盘 / 在线站 / CMS 采集 / 磁力**，
自己抓取、自己写解析、自己实现能力、自己过鉴权。

---

## 目录结构

```
dist/        已发布产物（客户端测试用；manifest + <version>/{bundle.js,sites.json,pools.json}）
seeds/       四类站点清单
  4k-pan.json / online.json / cms.json / magnet.json
  remote/    item.txt、config_site.json、String.txt、meta.json（4K 站公共配置）
src/         引擎核心（engine、fetch、rules、types、pan 网盘中枢、sites/_base.ts）
scripts/     refresh-config.mjs（拉公共配置）、refresh-release.mjs / release-pages.mjs / release-dist.mjs（发布页刷新与就地更新 dist）、publish.mjs / publish-remote.mjs（发布）
relay/       取页中继服务源码（VPS 上跑）
debug/       按站点调试目录（debug/<站点 key>/）
docs/        规范与契约：PORT_GUIDE、PACK-INTERFACE-CONTRACT、ARCHITECTURE、PAN-REGISTRY、REFRESH-CONFIG、REFRESH-RELEASE、HEALTH-REFRESH、RELAY
```

## 两个入口约定

- 站点模块只导出三个能力：`search` / `detail` / `play`（没有的能力不导出）
- 写站点按 `docs/PORT_GUIDE.md`：**先理解，再翻译** —— 读懂站点的接口、鉴权、解码、字段，用我们自己的写法实现；不逐行照抄

## 刷新与发布

```
node scripts/refresh-config.mjs      拉 item.txt → config_site 域名池 → seeds/remote/
node scripts/refresh-release.mjs     拉各站地址发布页（check.js / 站点专用 HTML）→ 回写 seeds 与发布页快照（已接入 guanying、qiwei、panku、libvio、duoduo）
node scripts/publish.mjs --git       白名单发布 dist（不要 git add -A）
```

每日 `health.yml` 的 VPS job 在探活前以 best-effort 方式运行 `refresh-release.mjs --site guanying,qiwei,panku,libvio,duoduo --dist dist`（缺工具/失败只 warning 并沿用旧池）；是否已在远端生效以首次 `publish.mjs --git` 为准，详见 `docs/REFRESH-RELEASE.md`。
