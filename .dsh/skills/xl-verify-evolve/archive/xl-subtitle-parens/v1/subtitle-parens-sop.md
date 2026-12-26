# xl-subtitle-parens SOP（旧章内心独白字幕批处理）

> 来源：2026-12-26 第八章字幕批处理。用户要求「角色内心独白要和角色台词区分开来，内心独白的字幕要加一个 （） 括起来」。
> 脚本：`.dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py`。本技能只补字幕括号并重烧，$0，不重生成、不补录、不改正文/分镜。

## 1. 适用 / 不适用

适用：
- 旧章已有 `units[].dialogues[]` 里 `kind:"inner"` 的角色内心独白，且已经有一条对应的 `subtitleTimings[].text`，但字幕行没有全角括号。
- 用户点名某章/某几段旧成片要「独白字幕加括号」「把独白和对白区分开」。
- 需要可回滚、可复核的整章批处理：第八章 25 段、56 条已用该类逻辑跑通；第十章、第十一章等旧单尚有未括独白。

不适用：
- 新段/新工作单：`params.subtitleConvention="v2"` 的文字规则归 `xl-workorder-init` / `xl-storyboard-prompts` / `xl-unit-plan`；新生成就在文案里带括号。
- 第三人称旁白（`speaker:"字幕"`）改角色第一人称：归 `xl-narration-to-inner`（还要改写文案、补录，不是本技能）。
- 手机消息字幕样式/是否参演/消息卡：归 `xl-stitch` 与 `xl-verify-evolve` 的 v2 规则，本技能不碰。
- 要重做口型/画面/声音：走 `xl-video-gate` + `xl-happywan` 等，可能花钱；本技能不是那条路。
- 只想改文字但不想重烧：本技能会从 `concat.mp4` 强制重烧全部候选；若需别的粒度单独处理。

## 2. 先核源（不要直接改文件）

- 真源是 `data/workorders/ch{N}_seg{SS}.json` 的 `dialogues[].kind=="inner"` 原文；不要仅凭 `speaker` 名字判断（老单 `spoken` 可能缺省 `kind`，`speaker:"字幕"` 是旧旁白，`（消息）` 是手机消息）。
- 对应字幕行：`units[].subtitleTimings[]` 中 `text == inner原文`（可能已是 `（原文）`）。`units[].subtitle` 是展示分行的汇总：多行 unit 只改独白行，对白行保持原样。
- 前提检查：
  - 当前 ASS 的 `Dialogue` 纯文本序列与 workorder 的 `subtitleTimings[].text` 序列逐条相等（脚本不匹配会报错，先人工核，不自动猜）。
  - 每段有 `data/xl/ch{N}/seg{SS}/concat.mp4`（未烧字幕基片）和现有 `assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass/.mp4`。
  - 同章成片标准：15.000s / 854×480 / 24fps / h264 yuv420p / AAC 48kHz 2ch。
- 已带括号的行是 v2 或此前补过的 → 原样跳过、不重复加；完全都带的段在 `--build` 输出 `SKIP`。旧旁白/手机消息即使不是内心独白，也不会被夹带。

## 3. 命令（项目根 `E:\Project\web_book_new`）

```powershell
# 预演整章（只写 temp，不改交付）
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --build
# 只预演 2 段
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --build --only 01,02
# 应用：先备份→替换→内置复核→报告
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --apply
# 单独复核
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --check
# 回滚（恢复 backup 里所有文件，删本次报告）
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --restore
```

默认路径：
- 候选/结果：`temp/xl-subtitle-parens/ch{N}/build/segSS/{chN_segSS_15s.ass,.mp4}`, `build/results.json`, `build/segSS/previews/*_preview_s*.png`, `build/segSS/new_workorder_base.json`。
- QA 拼图：`temp/xl-subtitle-parens/ch{N}/qa/ch{N}_inner_parens_sheet_*.png`。
- 备份：`data/xl/ch{N}/_backup_subtitle_v1/<原相对路径>`（mp4、ass、全部 preview*.png、workorder；有 `subtitle-timings.json` 也备份）。
- 报告：`data/xl/ch{N}/RESUBTITLE_INNER_REPORT.md`。

第八章当时的工作目录是旧的 `temp/ch8-resubtitle-inner`；要复核已完成的第八章用：
`python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 8 --check --work-dir temp/ch8-resubtitle-inner`
（备份用同一默认 `data/xl/ch8/_backup_subtitle_v1`，无需另指定）。

可选覆盖：`--root <项目根>`（测试 fixture）、`--work-dir <目录>`、`--backup-dir <目录>`。

## 4. 脚本怎么改（纯函数 ownership）

`transform_workorder(wo, seg)`：
- `dialogues[].text` 是原文，必须无括号，一字不改。
- 对每个 `subtitleTimings` 项：`base = 去外层全角括号(text)`；若 `base in 本 unit 的 inner 原文集合`，则把 `text` 写为 `（base）`。已带括号的计入 `already` 不再改。
- `unit.subtitle` 按 `\n` 分行：`unwrap(line) in inner_set` 的行写 `（…）`，其他行原样（含 `（笑）` 这种消息/对白自带括号也不动）。
- 若 `speaker` 含「内心独白」但文本不匹配任何 `kind:"inner"`，或某个 `kind:"inner"` 没有对应 timing → RuntimeError，不猜不改。
- 返回 `(new_wo, 本次新括数, 原有已括数)`；`new_wo` 里不碰其他字段。

`transform_ass(ass, inner_texts)`：
- 只处理 `Dialogue:` 行的第 10 字段，保留开头 ASS 覆盖标签（如 `{\fad(120,120)}`）。
- 取 `plain = 去掉 {...} 标签`；`base=unwrap(plain)` 命中 inner 原文才写入 `（base）`；已带括号保留。行数/文本必须与 timings 对应，否则报错。
- 保留原换行风格 `\n`、样式行和心理/对白行顺序。

## 5. 重烧（$0 的硬做法）

`--build` 每段：
1. 从 `data/xl/ch{N}/seg{SS}/concat.mp4` 取无字幕视频（0:v:0）。
2. 从**旧成片**取 AAC 音频直拷：`-map 1:a:0 -c:a copy`（逐包不变；不重编码音频，不 `-an`）。
3. `-vf ass=ch{N}_seg{SS}_15s.ass`（新 ASS 写在 scratch cwd，用相对文件名，避免 Windows 盘符冒号过滤坑）。
4. `libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 24 -t 15`，`-movflags +faststart`。
5. **不要**从旧成片取视频：它已烧了旧括号的字幕，会叠字。不要改 raw/clips/首帧/混音 wav。

`verify_candidate`：ffprobe 时长/宽高/fps/编码、音轨规格；`audio_stream_hash(new)==audio_stream_hash(old)`（ffmpeg `-f streamhash -hash sha256`）否则拒。

## 6. 验收与落账

`--apply` 成功后内置 `check_all()` 逐段核：
- workorder 与备份相比：只允许 `updatedAt`、新增/更新 `checks[]`（`id:"resubtitle-inner-parens-v1"`, `gate:"xl-stitch"`, `status:"pass"`）、`units[].subtitle`、`units[].subtitleTimings[].text` 变化；`dialogues`、`prompt`、费用、attempts、stage、next、route 必须深等。
- 每条 inner：`dialogues[].text` 仍无括号；subtitle 有 `（原文）`；timings 有 `（原文）`；其他文本原样。
- ASS 的纯文本列表 == workorder timings；带括号行数 ≥ inner 数。
- 新成片 15s / 854×480 / 24fps / h264 / AAC；音频流 hash == 旧成片；文件 sha 变了（确实重烧）。
- 预览：`_preview_s{i}` 按全字幕时序（有文本的 timings 顺序，从 1 开始）中点抽；`_preview_u{k}` 是该 unit 内心独白时段中点（无 inner 就全 timings 中点；无字幕取 unit 中心）；`_preview.png` 复制 `_preview_u1`；只替换交付目录里原有名称的 preview（旧 seg01 的 `s1..s5` 也重抽）。QA 拼图只读候选帧，供人工看括号完整/不裁切。
- 最后再跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/ch{N}_seg{SS}.json` 与 `verify-workorder.mjs …`；旧章没有 `subtitleConvention:v2` 时验证器不会强检括号，所以本技能自己的 check 才是主证据。不要为了过验证器去给旧单写 `v2`（会触发消息 kind 等其它要求）。
- `costUsd`、`attempts[]` 一毛不动，脚本 $0，不调用模型。

## 7. 坑与边界

- **旧「字幕」旁白不括**：例如 ch8_seg20 u2「和那天晚上一样的对白。」是 v1 留下的第三人称旁白，不在 dialogues、无配音；它不是角色内心独白。脚本不自动转第一人称、不补 TTS（另走 `xl-narration-to-inner` 需用户确认）。报告会列这些例外。
- **手机消息不加括号**：`speaker` 里有「消息」的或文本本身带全角括号（如「（笑）」）都不是独白；按内容相等判断，绝不按「含括号」猜。
- **已带括号旧 v2 跳过**：整段 skip 不重烧；部分带（如 ch9_seg02 u3 已有一条 `（我听着不对劲。）`）只补缺的行，已带的不重复。
- **ASS 行有 fad 标签**：`{\fad(120,120)}` 必须保留；不能直接整行加括号（会把标签也包进括号/解析失败）。
- **Windows ffmpeg ass 路径**：`ass=文件名` 在 cwd=scratch 下最稳；绝对 `E:\...` 在 filter 的冒号转义会坑。
- **备份必须新**：`--backup-dir` 已存在时 `--apply` 拒绝，避免覆盖最早原件；需重来先 `--restore`，确认后移走备份。`--restore` 用备份原样覆盖并删报告。
- **不整章升级**：不改 `params.subtitleConvention`、message kind、prompt；不碰上游 beats/prompts/voice 历史文档（它们记录旧状态）。
- 章节名/段数从 workorder 文件名自动发现，无硬编码；不同章单独 workdir/backup/report；不要把另一章覆盖。

## 8. 本次第八章实例（已落地）

- 25 段、102 条 ASS 文本（56 inner / 42 对白 / 3 消息 / 1 旧「字幕」旁白）；56 条独白全部加全角括号；对白、消息、旁白不加。
- 每段只重烧字幕：`concat.mp4` 视频 + 旧成片 AAC `-c:a copy`；25 个成片仍 15.000s / 854×480 / 24fps / h264 + AAC；音频流 SHA-256 逐段与旧成片一致；`attempts[]`/`costUsd` 不变。
- 25/25 `validate-workorder` + `verify-workorder` PASS；56 条中点抽帧看板见 `temp/ch8-resubtitle-inner/qa/inner_parens_sheet_1..4.png`；报告 `data/xl/ch8/RESUBTITLE_INNER_REPORT.md`；旧版 `data/xl/ch8/_backup_subtitle_v1/`（181 文件）。
- 旧执行脚本留在 `temp/ch8-resubtitle-inner/resubtitle_ch8_inner.py` 作当时证据；本技能脚本已泛化到任意章节，另用 ch8_seg01 原始备份做了隔离 fixture 全流程回归（build→apply→check→restore；候选 sha 与当时实跑 seg01 成片一致）。

## 9. 回归

```powershell
python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/test-subtitle-parens.py
node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs
```

`test-subtitle-parens.py` 9 tests：正例（只包 inner，对白/消息/旧旁白不动，ASS fad 标签保留）、幂等、已带括号/部分带括号、负例（timing 缺 inner、speaker inner 无 kind、dialogue 原文被括、ASS 缺行）。
隔离 fixture（不写现有交付）：
`temp/xl-subtitle-parens-regression/fixture-root`（只放第八章 seg01 原始 pre-paren 版），`--root` 指向它跑 `--chapter 8 --build/apply/check/restore`；负例另改 dialogue inner 文本后 build 退出 1。
