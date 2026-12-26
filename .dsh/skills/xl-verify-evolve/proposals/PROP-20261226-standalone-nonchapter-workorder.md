# PROP-20261226 · 非章节短片/测试工作单缺口（仅提案，未落地）

- 触发：2026-12-26 用户「测试非小说章节视频生成效果，生成一个林晚的跳舞视频，15秒」。完成了 ch99_seg01，但走的全是章节形状的占位。
- 现状（before）：
  1. `_shared/workorder.schema.json` 的 id 只允许 ^ch[0-9]+_seg[0-9]{2}$，chapter≥1、segment≥1；validate-workorder/verify-workorder 都按 chN_segSS 推路径。
  2. xl-workorder-init 强制 `data/chapters/ch_{N}.json` 存在；无章节的命题、测试短片、动作/舞蹈 demo 没有入口，只能造 ch99 占位（本次做法，可过 canonical validate+verify，但语义上是假章号）。
  3. xl-storyboard-prompts/check-prompts.mjs 要求 chapterFile + 台词表；无正文无台词的舞蹈/纯画面段不适用（check-prompts 报「找不到章节文件」「未找到台词表」）。xl-unit-plan 也默认 dialogue/inner 字段。
  4. verify-workorder.mjs 要求 .ass 必须存在并含时间格式/Dialogue；无台词段也得做一条片名条才能过（本次用 0.30–3.20s「林晚 · 白裙独舞」顶替）。纯画面段应当允许无 .ass / 0 Dialogue。
- 建议（after，待用户确认；本次未改）：
  - schema 里把 `id` 放宽为 `^(ch[0-9]+_seg[0-9]{2}|[a-z][a-z0-9-]{2,60})`，chapter/segment 改 optional（或加 `kind:"non-chapter-test"` 分支）；`source.originalRequest` 作为非章节来源。
  - verify-workorder 对 `kind=="non-chapter-test"`：不派生 chN 路径（必须 deliverables 显式）；无 dialogues 且 subtitle 为空时允许无 .ass 或 0 Dialogue；其余成本/首帧/时长/音轨/桥接检查保持。
  - check-prompts 对非章节只查五时间码/图片编号/参考映射/负向词/声音只写音效；跳过逐字正文与台词表。
  - 新任务类型另做 recipes `standalone-dance-test.md`：16:9/480p/3×5s、同镜连续尾帧交接、无台词仅片名条。
- 回归：不改既有章节工作单的字段/验证结果；用 ch99_seg01 作回放用例（validate+verify PASS）。
