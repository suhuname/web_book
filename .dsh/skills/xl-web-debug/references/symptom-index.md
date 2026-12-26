# web_book_new 症状 → 排查起点

| 问题场景 | 可能原因 | 排查起点 |
|---|---|---|
| 局域网打不开 | 服务器未启动 / 不在同一 Wi-Fi / 防火墙未放行 8000 | 先 `python server.py` → 防火墙放行 8000 |
| 阅读页内容没更新 | `novel.json` 不是最新 / CDN、浏览器缓存 | 编辑器点「保存」→ 强刷 Ctrl+F5 |
| 章节显示不对 / 缺失 | `novel.json` 与 `chapters/` 不一致 / `novel.js` 过期 | `_load_novel()` 重建逻辑 → 重新保存 / 重启 |
| 编辑器保存失败 | 服务器 API 不可用 / localStorage 异常 | `_save_novel()` → 前端降级「下载 JSON」分支 |
| 手改章节后不生效 | 未按 `{id,title,summary,content}` 格式 / 未刷新 | `data/chapters/ch_*.json` 格式 → 编辑器「刷新」/ 重启 |
| 章节插入后编号错乱 | 手动改导致 novel.json 与文件不同步 | 用 `tools/insert-chapter.js`，别手改 |
| 云端 / `/read` 短链失效 | vercel.json 路由 / 未重新部署 | `vercel.json` rewrites → `publish.bat` 重新部署 |
| 手机主题 / 分享失效 | reader.js 分享解码异常 | `decodeShareData()` → hash 数据格式 |
| Markdown 预览异常 | 正则匹配错误 / 嵌套语法 / 特殊字符转义 | 共享 `js/markdown.js` 的 `MarkdownRenderer.render` / `_inlineMarkdown` |
| 字数统计不准 | 中英混排计数逻辑 | `js/app.js` 的 `_countWords` |
| 新增章节后 UI 未刷新 | DOM 更新遗漏 / 计数器未同步 | `_addChapter` → `_renderChapterList` |
| 页面卡在「加载中」 | `novel.js` 未加载 / `window.__NOVEL_DATA__` 为空 | `_loadNovelData()` → 检查 `data/novel.js` |
| 响应式布局错乱 | 媒体查询边界 / 窄屏溢出 | `css/style.css` 的媒体查询 |

> 通用排障方法论用全局 `systematic-debugging` / `diagnosing-bugs`；这里是本项目的入口表。
