# xl-reasoning-tier 规格（参考）

## 事实（DSH 0.3.0-rc.5，实测 `request/header.config.reasoningEffort`）
- 会话模型选择（provider / model / reasoningEffort）在会话创建时取当前默认，发出请求后写进 request/header；当前默认 `deepseek-official / deepseek-flash @ high`（2026-12-26 实测）。
- **deepseek-flash 只接受 `low` / `high` / `max`**。2026-12-26 在 xl-video 测试会话调用
  `session/selectModel {provider:"deepseek-official", model:"deepseek-flash", reasoningEffort:"medium"}`
  被拒：`session/model-unavailable: provider "deepseek-official" model "deepseek-flash" does not support reasoning effort "medium"`。
  可用档以模型目录为准；本机不要用 medium。
- 没有任何 per-preset / per-call 的路由默认字段；预设插件只能改工具 / 提示词。agent preset 不提供 reasoning 默认。
- 所以：**推理档要在新会话的模型选择器手选**；要换档就换会话（本计划的阶段分会话本来就要开新会话）。
- `budget.mjs audit` 会从日志 `request/header.config.reasoningEffort` 报 `reasoningEffort`，可以核对真的选到了。

## 推荐
| 阶段 | 档 |
|---|---|
| 新章方案 / 新规则讨论 / 异常归因（≥2 次失败） | max |
| storyboard-prompts / unit-plan 改写 / 语义判断 | high |
| build-pack / flow status|gate|videos|verify / 读短回执 / 登记字段 / 等任务 | low |

## 预算
目标：output token 降 25~40%，且 `outputPerStep ≤ 4000`（`budget.mjs audit` 的 warnings）。
若超限：先确认不是 `high` 在机械阶段空转，再拆步 / 换 low。总 token 的主要杠杆仍是首轮固定开销 + 阶段重打包，不是降档。
实测：新 xl-video 会话默认仍继承 high（全局默认）；手选 low 后 `request/header.config.reasoningEffort=low`。
