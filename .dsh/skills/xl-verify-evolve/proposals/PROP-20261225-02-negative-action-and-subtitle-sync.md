# PROP-20261225-02 · 关键「不做」动作写法 + 字幕跟实际开口帧（已落地 v2）

- 目标技能：`xl-unit-plan`、`xl-stitch`（各一处硬规则 + 对应 reference）
- 发现于：ch7_seg02 首次试点（u2 v1 reject；u1 字幕入点偏早）
- 风险等级：低（只补写作 / 装配规则，不改模型、价格、时长、台词）
- 状态：**回归通过，已自动落盘 v2**

## 偏差 A — u2 v1 顾深转头露侧脸（xl-unit-plan）

- 证据：`data/xl/ch7/seg02/review/u2_sheet10.jpg`、`u2_t0.8.jpg`、`u2_t1.6.jpg`
- 事实：prompt 写了「头也不回」，HappyWan Lite 仍在开口的约 0–2.5s 把头转向左后方、露出侧脸；丢掉这一段最关键的克制节拍 → `xl-clip-review` 判 REJECT。
- 修复：重做 u2 首帧（严格正背面）+ 把「不做」写成**可执行的正面约束**：「后脑勺始终正对镜头、头一动不动、绝不扭头也不露侧脸」，negative 加 `转头、回头、侧脸、正脸、面对面`；v2 PASS。

`xl-unit-plan/SKILL.md` 硬规则新增：

```text
- 关键「不做」的动作要写死成正面约束（例：`头也不回` → 「后脑勺始终正对镜头、头一动不动、绝不扭头也不露侧脸」，negative 加 转头/回头/侧脸/正脸）；只写否定句模型会转头（ch7_seg02 u2 实测）。
```

`xl-unit-plan/references/unit-spec.md` 的「要点」新增同主题两条（含实测数值与做法）。

## 偏差 B — u1 字幕比实际开口早 2.4 秒（xl-stitch）

- 证据：`data/xl/ch7/seg02/review/u1_sheet10.jpg`、`u1_tail_sheet.jpg`（2.0s 起每 0.4s 一帧）
- 事实：u1 的 0–2.8s 是低头犹豫，约 3.0s 才抬眼开口；最初按 3 秒节拍写 `0.40–4.60s`，字幕先出现 2 秒多才开口。改成 **2.80–4.80s** 后与口型对齐（抽 `3.4s` 帧确认，见 `assets/renders/ch7/ch7_seg02_15s_preview_u1.png`）。

`xl-stitch/SKILL.md` 第 3 步追加：

```text
**字幕入点跟着片段里的实际开口帧走（抽帧确认，不要照 3 秒节拍起点硬套）**。
```

`xl-stitch/references/stitch-sop.md` 新增「3b. 字幕入点：跟实际开口帧，不跟 3 秒节拍」（含抽帧命令与 2.80–4.80s 实测）。

## 回归证据

- 静态：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过
- 全链：`verify-workorder.mjs data/workorders/ch7_seg02.json` → 通过（成片 15.000s、字幕 2 条、抽帧目视）
- 回放：u2 v2 的 prompt 含「后脑勺始终正对镜头」「绝不扭头也不露侧脸」，negative 含「转头、回头、侧脸」；`assets/renders/ch7/ch7_seg02_15s_preview_u1.png` 显示 3.4s 字幕已对齐。
- 花钱测试：无（$0）
- 旧版存档：`xl-verify-evolve/archive/xl-unit-plan/v1/`、`archive/xl-stitch/v1/`
- 变更记录：`_evolution/CHANGELOG.md` 2026-12-25 v2 条目
