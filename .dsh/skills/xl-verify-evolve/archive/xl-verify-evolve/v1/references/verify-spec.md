# 验证与演化规范（xl-verify-evolve）

## 验证（每次 15 秒段交付后）

1. 自动：`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/ch7_seg02.json`
2. 人工/代理肉眼：
   - 看 `assets/renders/ch7/ch7_seg02_15s_preview.png`（字幕）
   - 抽 3 条 clip 的关键帧，确认人物 / 服装 / 动作
   - 听音轨（如有）
3. 对照 `_shared/workorder.md` 的硬约定逐项核：
   - 3 unit × 5s = 15s；成片 15.000s ±0.05
   - 480p、16:9、h264
   - 成本：`costUsd <= hardCapUsd`；实际与 attempts 一致
   - 所有 attempts（含失败/重试）已记
   - 字幕与台词表一致
   - 证据文件：frames、clips、review.md、gate 记录
4. 写 `data/xl/ch{N}/seg{SS}/verify.md`：通过 / 不通过项、证据、结论。
5. 写 case：`xl-verify-evolve/cases/CASE-YYYYMMDD-<id>.md`
6. 更新 `.dsh/skills/_evolution/STATUS.md`

## 自动检查（verify-workorder.mjs）

- JSON 语法 / 必填字段
- params 价格档：`opendesign:happywan-lite` / `480p` / `5` 秒
- units：3 条、连续 0-15、各 5 秒；全部 pass
- 文件存在：frames / clips / 成片 / .ass / preview
- ffprobe 实测：成片 duration 15.000±0.05、宽高 854×480、fps 24
- 成本：`costUsd <= hardCapUsd`
- checks 包含 xl-video-gate / xl-clip-review / xl-stitch / xl-verify-evolve 的 pass
- stage == verified，next == []

## 演化

### 触发
- 同一类偏差 ≥2 次
- 出现没覆盖的新任务
- 用户指出问题

### 流程
1. 写 case（偏差 + 证据文件 + 影响）
2. `proposals/PROP-YYYYMMDD-NN.md`：
   - 目标技能 + 段落（引用 `SKILL.md:行号`）
   - before → after（逐句）
   - 为什么（证据）
   - 回归方案（`check-skills.mjs` + 已有 case 回放 / dry-run）
   - 风险等级（低 / 高）
3. 低风险（措辞、检查项、示例）：回归通过 → 落盘 → 版本 +1 → CHANGELOG → 旧版存 `archive/<skill>/v{n}/` → 修改 `SKILL.md` 的 `version:`（或新核对项）
4. 高风险（换模型/价格策略、增新技能、删硬规则、改正文/分镜）：**只提案，等用户确认**
5. 每次改动都要有回归证据：`proposals/` 里写命令与结果输出摘要；`CHANGELOG.md` 记录日期/技能/版本/改动

### 边界
- 验证技能只记录、验证、提案；不替代其他技能干活（不生成、不剪片）
- 任何花钱的回归测试先报预算再经确认
- 不改正文 / 分镜

## 文件

- `cases/CASE-YYYYMMDD-<id>.md`
- `proposals/PROP-YYYYMMDD-NN.md`
- `archive/<skill>/v{n}/`（旧版整个技能目录副本）
- `../../_evolution/STATUS.md`、`../../_evolution/CHANGELOG.md`
