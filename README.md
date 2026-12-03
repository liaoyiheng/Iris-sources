# Iris Sources

Irisoptic 客户端的站点源包。客户端只需比对 md5 增量更新。

## 客户端更新流程

```
1) GET https://raw.githubusercontent.com/liaoyiheng/Iris-sources/main/dist/version.json
2) 读 bundleMd5 / sitesMd5，与本地文件的 md5 比对
3) 不一致才下载：
   https://raw.githubusercontent.com/liaoyiheng/Iris-sources/main/dist/bundle.js
   https://raw.githubusercontent.com/liaoyiheng/Iris-sources/main/dist/sites.json
4) 下载后校验 md5，替换本地文件
```

## 文件说明

| 文件 | 用途 |
|---|---|
| `dist/version.json` | 版本 + 每个文件的 md5/sha256 + 健康度统计 |
| `dist/bundle.js` | 源包主程序（单文件 IIFE，ES2020） |
| `dist/sites.json` | 站点配置 |
| `dist/manifest.json` | 源包清单 |

`version.json` 的 `health` 字段给出最近一次 e2e 验证结果（可播放数 / 需嗅探数 / 失败数）。
