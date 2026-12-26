# 部署（publish.bat / Vercel）

## 前置检查
- `node scripts/bump-version.mjs`：把 `index.html` / `reader.html` 里 `?v=<旧值>` 更新为当前时间戳 `YYYYMMDD-HHmm`。
- `node scripts/contract-check.mjs`：前后端契约必须通过。

## 一键发布
- 运行 `publish.bat`（Windows；UTF-8，`chcp 65001`）。
- 它依次：检查 `vercel` CLI → `vercel whoami`（未登录会 `vercel login`）→ `bump-version.mjs` → `contract-check.mjs` → `vercel --prod --yes`，输出写到 `.vercel_output.txt`，提取 https 链接。

## vercel.json 的关键点
- `rewrites`: `/read` 与 `/read/:path*` → `/reader.html`。
- `headers`: `/data/(.*)` → `Cache-Control: public, max-age=0, must-revalidate`；全站 `X-Content-Type-Options: nosniff`。
- `cleanUrls: true`、`trailingSlash: false`。

## 发布后核验
1. 生产 URL 能打开首页 / 阅读页。
2. `…/read` 与 `…/read/任意` 落到 reader.html。
3. 打开一章确认是最新内容（数据缓存按上面的 header 走）。
4. 记录部署 URL 与时间；失败时贴 `.vercel_output.txt` 的报错，不重试到成功为止。

## 其他
- `_redirects`：根路径重定向到阅读页。
- 改 `publish.bat` 时注意批处理编码（UTF-8 + `chcp 65001`）；见全局 `windows-batch-authoring`。
