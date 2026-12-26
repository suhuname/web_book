---
name: xl-reasoning-tier
description: 按步骤难度选推理档位。
version: 1
---

# xl-reasoning-tier

> 只决定这一步用哪档 reasoning；不改模型 / 价格 / 创作规则，不逐调用硬切。

## 接口卡
- **读**：当前阶段 pack、这一步的难度、`budget.mjs audit` 里的 `reasoningEffort / outputPerStep`
- **写**：无文件；在**新会话的模型选择器**里选档（会话级）
- **不做**：不改视频模型 / 价格；不擅自全局改默认档；不为了省 token 省掉必要检查

## 档位（2026-12-26 实测 deepseek-flash：只有 low / high / max，没有 medium）
| 档 | 什么时候（正例） | 反例 |
|---|---|---|
| `low` | 机械执行阶段：`build-pack`、`flow status/gate/videos/review/stitch/verify`、读短回执、登记字段、等任务 | 方案设计、异常归因 |
| `high` | 常规改写提示词、语义判断（台词归属 / 旁白 or 独白）、unit-plan 改写；也是当前默认档 | 纯执行命令 |
| `max` | 方案设计、新规则、连续两次修不好的异常、大取舍 | 例行流水线 |

- `medium` 对 deepseek-flash **不可用**：`session/selectModel {reasoningEffort:"medium"}` 实测报 `session/model-unavailable: ... does not support reasoning effort "medium"`。别写它。

## 步骤
1. 新会话发第一句前，在**模型选择器**把推理等级选成对应档（DSH 是会话级设置；没有 preset 级默认）。
2. 阶段边界换档：常规流水线开工用 `low`；要模型改写提示词 / 判断语义 → `high`；方案 / 新规则 / 连续异常 → `max`（别把长推理带进后续机械阶段）。
3. gate → happywan → clip-review → stitch → verify 这类机械执行默认 `low`；`xl-video` 新会话若默认是 high（当前全局默认），第一句前手选 low。
4. 审计：`budget.mjs audit --workorder <id>` 看 `outputPerStep` 与 `reasoningEffort`；超 4k output/步先降档并拆步。

## 硬规则
- DSH 的 reasoningEffort 是**会话级**：不要声称「每次工具调用可单独切档」；要换档就开新会话或模型菜单手选。
- 降档只影响推理输出多少，不改变首轮固定上下文；省总 token 仍靠 pack / 预算 / 固定 CLI。
- 不因为降档就跳过 xl-video-gate / 校验 / 肉眼复核。
- 可用档位以当前模型目录为准；口径与实测见 `references/reasoning-tier-spec.md`。
