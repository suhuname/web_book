# 旧版 write_book 项目地图

- 项目根：`E:\Project\write_book`
- 形态：基于浏览器的中文小说编辑工具（旧版）；13 章数据；不是 git 仓；2026-07 后基本没动。
- 主项目是 `E:\Project\web_book_new`（39 章）。**不要拿旧版路径当主项目。**

## 目录

```text
write_book/
├── index.html              # 主入口：工具栏、章节列表、编辑/预览面板、弹窗
├── css/style.css           # 全局样式：暗色主题、响应式、Markdown 预览
├── js/app.js               # 核心逻辑（~970 行）：Storage / MarkdownRenderer / App
├── data/novel.json         # 小说数据（book 元信息 + chapters）
├── data/novel.js           # window.__NOVEL_DATA__ 注入
├── server.py               # 目录里有这个文件（旧 skill 原文没写；以源码为准）
└── tools/ …
```

## 关键类 / 模块（2026-07 行号快照，以源码实际为准）

| 类 / 模块 | 位置 | 职责 |
|---|---|---|
| `Storage` | `js/app.js` ~15–51 | localStorage：load / save / export |
| `MarkdownRenderer.render()` | ~60–238 | Markdown → HTML 块级渲染 |
| `MarkdownRenderer._inlineMarkdown()` | ~243–273 | 行内标记渲染 |
| `App` | ~278–964 | 主控制器：全部 UI 交互和数据流 |
| `App._start()` | ~328–357 | 绑定事件 → 加载数据 → 初始化 |
| `App._loadNovelData()` | ~366–400 | 从 `window.__NOVEL_DATA__` 加载，合并 localStorage |
| `App._mergeSavedWithJson()` | ~407–460 | 合并 localStorage 与 JSON 原始数据 |
| `App._renderChapterList()` | ~612–668 | 渲染左侧章节列表 |
| `App._addChapter()` | ~702–722 | 新增章节 |
| `App._switchChapter()` | ~686–700 | 切换当前章节 |
| `App._saveToJsonFile()` | ~847–919 | 存到 novel.json（File System Access API / 降级下载） |
| `App._countWords()` | ~934–941 | 中英文混合字数统计 |
