# server.py 维护笔记

## 约束
- 零依赖：只用 Python 标准库（`http.server.ThreadingHTTPServer` 等）。不引第三方包。
- 端口 / 防火墙规则 / 数据路径从 `config.py` 取（`PORT` / `FIREWALL_RULE_NAME` / `DATA_FILE`）。
- 前后端契约：`TOOL_CONTRACT.md`；`js/config.js` 是前端端点的声明。
- 数据形状：`data/chapters/ch_N.json` = `{id,title,summary,content}`。

## 读代码的入口
- `do_GET`：`/api/novel`（→ `_load_novel()`）、`/api/info`、`/read` 302 → `reader.html`。
- `do_POST`：`/api/novel`（→ `_save_novel()`）、`/api/chapter`（单章保存）。
- `_load_novel()`：从 `novel.js` 的 `CHAPTER_MANIFEST` 顺序读 `data/chapters/<id>.json` 重建 `{book, chapters}`。
- `_save_novel(data)`：写 `data/chapters/<id>.json`（4 空格缩进）+ 生成 `data/novel.js`（清单 + 懒加载器，不含正文）。

## 改了之后
1. 如换了路由 / 参数：更新 `TOOL_CONTRACT.md`，核对 `js/config.js`。
2. `node scripts/contract-check.mjs` —— 必须绿。
3. `python server.py` 起服务，curl 或浏览器验受影响路由；`/api/info` 看 IP / 端口。
4. 别破坏静态文件服务与 `/read` 重定向。

## 常见坑
- 改了 `data/novel.json` 但没重新生成 `novel.js` → 阅读页还是旧清单。
- 新增路由没写进 `TOOL_CONTRACT.md` → contract-check 红。
- `data/novel.js` 是生成物，不要手改。
