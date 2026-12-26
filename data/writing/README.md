# data/writing —— 写作过程稿

由 `xl-write-*` 小技能产出，**不是**正式章节。

| 文件 | 来自 | 说明 |
|---|---|---|
| `ch{N}_brief.md` | xl-write-brief | 本章需求单（先给用户确认） |
| `ch{N}_draft.md` | xl-write-draft | 正文草稿 |
| `ch{N}_revise.md` | xl-write-revise | 按用户反馈改后的全文 |
| `ch{N}_check.md` | xl-write-check | 交稿验收清单（pass / fail + 证据） |

通过验收后由 `xl-write-sync` 写回 `data/chapters/ch_N.json` / `data/novel.json` / `data/novel.js`。
