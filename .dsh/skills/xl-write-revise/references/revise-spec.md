# 改稿规范（xl-write-revise）

## 输入
- 用户反馈原话（照抄，不改写）。
- 目标章：`data/chapters/ch_{N}.json` → `content`。
- 对照：`data/writing/ch{N}_brief.md`、`data/outline.md`。

## 改稿清单
1. 把反馈拆成逐条（哪一段、要改成什么、为什么）。
2. 引用原文定位（段落首句），逐段给 before→after。
3. 只改被点名的段落；其他段落保持原样。产出全文到 `data/writing/ch{N}_revise.md`。
4. 改后字数仍 ≥2000 中文字；保留原有钩子（除非反馈点名）。
5. 改稿前跑 `xl-write-backup`：`node tools/backup-chapter.js data/chapters/ch_N.json "<描述>"`。
6. 过 `xl-write-check` 后交 `xl-write-sync` 写回。

## 常见反馈类型
- 「对话太白」→ 补白描（动作 / 神态 / 停顿 / 环境感官），不改台词。
- 「对白归属不清」→ 把他说/她说改具体姓名，短句问答补「某某说/问」。
- 「字数不够」→ 在情节内扩写（细节、感官、心理），不灌水、不加总结句。
- 「结尾别总结」→ 删总结/感悟，改成停在画面、动作或钩子上。

## 不做
- 不改大纲 / 人设 / 时间线（要改 → `xl-write-outline`）。
- 不新增章节、不改其他章。
- 不顺手改用户没提到的措辞。
