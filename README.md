# Irisoptic Sources

Irisoptic 客户端的**站点源包**：一个纯静态 JS 包（ES2020 IIFE），由客户端在 QuickJS-NG 里执行，
通过 `globalThis.irisHost` 与宿主交互。

客户端只需比对 md5 增量更新，见下方「客户端更新」。

---

## 目录结构

```
├── src/            源包源码（TS）
│   ├── engine/     引擎：方言、取页、挑战、转存
│   ├── pan/        网盘驱动（夸克/UC/阿里/115/123/天翼）
│   ├── core/       工具与日志
│   └── types/      宿主契约与配置类型
├── test/           单元测试（293 个）
├── scripts/        运维脚本（流水线、审计、发布、清理）
├── sites/          配置
│   ├── sites.json        生成的启用站配置（客户端用）
│   ├── patches.json      站点补丁（人工/子代理适配结果，权威）
│   ├── overrides.json    开关与备注
│   ├── watchlist.json    已关闭站观察名单（不发给客户端）
│   └── captcha-sites.json 验证码站登记
├── dist/           发布产物（bundle.js / sites.json / manifest.json / version.json）
├── docs/           文档与历史报告
├── skills/         运行手册（pipeline-runbook.md）
├── relay/          取页/验证码中继服务
├── injector/       宿主注入器
├── research/       每轮生成的分析数据（gitignore，仅 fixtures 入库）
├── fixtures/       测试夹具（软链到 research/fixtures）
├─��� tmp/            临时目录（每轮清理，gitignore）
└── _archive/       一次性脚本与逆向产物（gitignore）
```

---

## 流水线（12 阶段，一条命令）

```bash
node scripts/pipeline.mjs                    # 跑到审核门停下，等人/模型决策
node scripts/pipeline.mjs --auto-approve     # 无人值守跑完
node scripts/pipeline.mjs --skip collect,analyze   # 跳过采集
```

```
① collect    clbug 订阅采集
② analyze    归一化去重 + 探活 + 提案
②b discover  扫已关闭站，挖可用入口（suggest/maccmsApi/pansearch/首页表单）
③ review     ★模型审核门★ 产出 decisions.json
④ intake     按决策入库（绝不默认 --accept all）
⑤ build      sites.json + bundle（含 md5）
⑥ verify     并发 8 路 e2e：搜索→详情→播放→m3u8 分片实测 + 失败项复测
⑥b health    连续 2 轮失败自动下线到观察名单
⑥c rebuild   有变动才重建
⑦ report     生成报告
⑧ publish    产出 version.json + 推 GitHub（只推 dist 白名单）
⑨ cleanup    清理临时文件
```

**只有两处需要模型介入**：③ 审核门、⑥ 失败站的深度排查（可派子代理）。

---

## 客户端更新

```
1) GET https://raw.githubusercontent.com/liaoyiheng/Iris-sources/main/dist/version.json
2) 比对 version.json 里的 bundleMd5 / sitesMd5 与本地文件
3) 不一致才下载对应文件，校验 md5 后替换
4) 全部一致则不产生流量
```

`version.json` 的 `health` 字段给出最近一次 e2e 结果（可用数/嗅探数/失败数）。

---

## 常用命令

```bash
node scripts/gen-sites.mjs          # 生成 sites.json（+ watchlist.json）
node build.mjs                      # 打包 dist/
node scripts/audit-concurrent.mjs    # 并发 e2e 审计
node scripts/enforce-health.mjs     # 健康门禁
node scripts/publish.mjs --git      # 生成发布件并推 GitHub
node scripts/cleanup.mjs            # 清理临时文件
node scripts/tidy.mjs               # 工作区整理（把一次性文件归档）
npx vitest run                      # 测试
```
