# Irisoptic-Sources

`Irisoptic` 客户端（Windows / Android / Android TV）使用的**纯 JS 影视源与网盘解析源包**。
构建产物为三个静态文件，由客户端内置 **QuickJS-NG（`rquickjs 0.14`）** 加载执行，**零服务端、零部署**。

```
dist/bundle.js      单文件 ES2020 IIFE → 挂载 globalThis.__IRIS_SOURCES__（无任何 Node 依赖）
dist/sites.json     站点配置（域名/镜像/模板/选择器/requiredPans），可独立热更新
dist/manifest.json  version + size + lowercase sha256
```

## 快速开始

```bash
pnpm install
pnpm gen:sites     # 由 research/ 资产生成 sites/sites.json
pnpm build         # → dist/{bundle.js,sites.json,manifest.json}
pnpm verify        # 隔离沙箱加载产物，断言零 Node 依赖 + 10 个方法均为 async
pnpm test          # vitest（48 项）
pnpm bench         # 性能基准（沙箱内跑 home/search/detail/play，含内存与管理预算校验）
pnpm e2e           # 真实站点联调：--site wogg --kw 漫长的季节
pnpm all           # typecheck + gen + build + verify + test + bench
```

## 开发工具

| 脚本 | 作用 |
|---|---|
| `pnpm gen:sites` | 由 `research/` 资产生成 `sites/sites.json`（含 ext/class 字符串回收的域名） |
| `pnpm ingest` | 从配置 `ext` + 反编译 class 字符串表回收域名 |
| `pnpm health` | 对已配置站发真实请求，统计规则可用性（写 `research/health.json`） |
| `pnpm calibrate` | 用「详情链接频次」自动反推列表选择器（写 `research/calibrated.json`） |
| `pnpm bench` | 性能基准 + 预算校验（heap ≤24MB、p95 阈值），超预算退出码非 0 |
| `pnpm e2e` | 真实网络全链路（home→search→detail→play），凭证只从环境变量读 |

联调凭证（**只走环境变量，不入库**）：`QUARK_COOKIE` `UC_COOKIE` `ALIYUN_REFRESH_TOKEN` `P189_COOKIE` `P115_COOKIE` `P123_TOKEN`；
网络出口用 `DEV_E2E_IFACE`（默认 `192.168.3.4`）+ `DEV_E2E_DOH`（默认 AliDNS）绑定直连，避免本机代理污染结果。

```bash
```

## 架构

```
src/
├─ index.ts          挂载 globalThis.__IRIS_SOURCES__
├─ api.ts            对外 10 个方法（init/getCapabilities/getSites/verifyPanCreds/
│                    cleanupPanTemp/home/category/search/detail/play）
├─ host/             ——（契约类型在 types/host.ts）
├─ types/            host.ts（irisHost v1 冻结契约）/ pack.ts（对外 API）/ sites.ts（配置 schema）
├─ core/             errors(4 错误码) / log(脱敏) / cache(TTL-LRU 2MB) / util(零 Node) / net(取消+重试)
├─ pan/              driver.ts（PanDriver 抽象）+ share.ts（10 种网盘识别）
│                    quark.ts / uc.ts / aliyun.ts（+ 189/115/123 扩展点）
├─ engine/           rules(归一化) / hosts(多域轮换+302学习+熔断) / fetch / dialect/(maccms,zdy,json)
│                    engine.ts（home/category/search/detail/play + token 编解码）
└─ sites/            （保留给"规则表达不了"的代码钩子，目标为空）
```

**设计约束**

- 无状态：不落盘、不缓存凭证；`creds` 每次按需传入，日志经 `redact()` 脱敏；
- QuickJS 兼容：`target=ES2020`、无 Node API、无 DOM（HTML 一律走 `irisHost.html`）；
- 内存预算：缓存 ≤ 2MB / 256 条，单响应 ≤ 4MB（宿主截断由 `truncated` 标记）；
- 站点数据驱动：新增站点只改 `sites.json`，不写代码。

## 契约来源

- 宿主契约（已冻结）：`docs/client-confirmation-brief.md`（含 Q1–Q12 拍板结论）
- 站点/域名/选择器来源：`docs/v2-pure-js-pack-plan.md` §9 与 `research/` 下的逆向资产
- 挑战策略：PoW 本地算、CF 交客户端；**不使用任何第三方求解服务**（`docs/challenge-outsourcing.md`）

## 测试

- `test/mock/host.ts`：Node mock 宿主（`fetch` + `cheerio` 模拟 `html.select` + `node:crypto`）；
- `test/core.test.ts`：分享链接识别 / URL 工具 / base64url / TTL-LRU / 日志脱敏；
- `test/engine.test.ts`：站点路由（search/detail/play）、错误码、下线站点、无效 token。

