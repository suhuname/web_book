---
name: xl-web-deploy
description: 发布 web_book_new 到 Vercel 并核短链。
version: 1
---

# xl-web-deploy

> 只管发布：发布前版本号 + 契约校验，发完核 `/read` 短链与线上页面。

## 接口卡
- **读**：`publish.bat`、`vercel.json`、`_redirects`、`scripts/bump-version.mjs`、`scripts/contract-check.mjs`、`TOOL_CONTRACT.md`、`references/deploy-spec.md`
- **写**：`vercel.json` / `_redirects` / 发布脚本（改它们时）；部署产生的线上版本
- **不做**：不改内容 / 前端逻辑；不略过校验

## 步骤（按 `references/deploy-spec.md`）
1. 先本地校验：`node scripts/contract-check.mjs` 必须通过。
2. 用 `publish.bat`：它会 `bump-version.mjs`（更新 `?v=` 时间戳）→ `contract-check.mjs` → `vercel --prod --yes`。
3. 发布后核：生产 URL 可开；`/read` 与 `/read/...` 落到 `reader.html`；`/data/*` 的 Cache-Control 为 `public, max-age=0, must-revalidate`；线上读一章确认最新内容。
4. 汇报：部署 URL、版本号、验证结果。

## 硬规则
- 不跳过版本号与契约校验；失败就停、贴报错，不硬发。
- 失败排查看 `publish.bat` 打印的 `.vercel_output.txt`。
- 改 `publish.bat` 时注意 Windows 批处理的编码（UTF-8 / `chcp 65001`）。
