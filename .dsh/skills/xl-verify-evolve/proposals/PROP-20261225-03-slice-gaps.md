# PROP-20261225-03 · 小切片缺漏补齐（已获用户确认并落地）

- 日期：2026-12-25
- 触发：用户问「当前技能小切片是否还有缺漏」→ 只读分析 7 项（入口 / 路由 / 通用验证 / 定妆资产 / reject 归因 / 音频后期 / 登记对账）→ 用户回「你分析的这些都可以落地」。
- 范围：影视线 `xl-*` + `_shared` + 校验脚本 + 资产规则 + 文档。**不动模型 / 价格策略**（仍 HappyWan Lite 480P 5 秒 / `nano-banana-3-lite` 1K）；不花钱；不改现有 `ch7_seg02` 工作单 / 成片 / 正文 / 分镜。

## 落地对照

| # | 缺漏 | 落地 | 主要落点 |
|---|---|---|---|
| 1 | 没有工作单初始化 owner | 新技能 `xl-workorder-init`：`scripts/new-workorder.mjs --chapter N --segment SS --title ... [--aspect]`；同 id 拒绝覆盖；空单 `stage=init`、默认 params、三项 cost 0 | `xl-workorder-init/`、`_shared/workorder.md` 初始化列改 owner、`_shared/workorder.schema.json` `units.minItems 1→0` |
| 2 | route 与 next 双轨会覆盖 | `route` 是唯一队列；`route` 非空 ⇒ `next == [route[0]]`；新增 `xl-skill-compose/scripts/route-step.mjs`（正常弹队首 / `--next` 偏离重排 / `--stop` 清队并 blocked）；12 个影视技能写路由规则；compose 重排；`route` 为空旧单照旧 | `xl-skill-compose/` v2、`_shared/workorder.md`「路由」、`compose-spec.md` §1/§1b/§6 |
| 3 | 全链验证器写死 ch7_seg02；schema 没人验 | 新增 `validate-workorder.mjs`（schema 子集 + 不变量）；重写 `verify-workorder.mjs` 按该单 params 判画幅 / 音频策略 / 段号；补 `deliverables`、`costAudit` 契约定义 | `xl-verify-evolve/scripts/`（v2）、`_shared/workorder.schema.json`、`verify-spec.md` |
| 4 | 定妆图 / 角色素材没有 owner | 新技能 `xl-role-lock`：补 3:4 全身定妆图 → 追加 `assets/manifest.json` locks / variants → `scripts/check-role.mjs`；旧 `tools/gen-portrait.py` 不引用 | `xl-role-lock/`、`assets/manifest.json` 规则 `draft_then_final`→`price_floor` |
| 5 | reject 后改 prompt 没人接；prompt 三家写 | reject 写 `归因: prompt｜frame｜model｜audio｜other`；prompt 归因回 `xl-unit-plan`（新增步骤 7「回炉改词」），frame 回 `xl-firstframe`；prompt 顺序固定 **主干→对白→环境声**、追加幂等 | `xl-clip-review` v4、`xl-video-gate` v5、`xl-unit-plan` v5、`xl-firstframe` v3、`xl-dialogue-voice` v4、`xl-ambient-sound` v3 |
| 6 | 音频只有生成 + 验声，没有后期 QC | `xl-stitch/scripts/audio-qc.mjs`：ffmpeg ebur128 量每条 clip + 成片 integrated LUFS / true peak；peak > −1 dBFS 或没音轨 = fail，成片不在 −18~−14 LUFS 或相邻 clip 差 >3 LU = warn；写 `checks[] gate="xl-stitch-audio"`；stitch 写 `deliverables`，verify 写 `costAudit` | `xl-stitch` v5、`stitch-sop.md` §6、`xl-verify-evolve` v2；未做混音 / BGM |
| 7 | 登记三件套手抄、STATUS 缺 29 行版本 | `check-skills.mjs` 对账 AGENTS.md 总数 / 6 组分组计数 / 41 个 description + STATUS 46 行版本 ↔ frontmatter；`STATUS.md` 补全 46 个；`AGENTS.md` 同步 46 / 15 影视 / 主线 | `check-skills.mjs`、`STATUS.md`、`AGENTS.md` |

## 版本与归档

- 新技能：`xl-workorder-init` v1、`xl-role-lock` v1（总数 44→46；影视 13→15）。
- bump：beats 2、prompts 3、unit-plan 5、dialogue-voice 4、ambient-sound 3、clip-bridge 3、firstframe 3、video-gate 5、happywan 4、clip-review 4、stitch 5、production-log 2、verify-evolve 2、skill-authoring 3、skill-compose 2。
- 旧版归档：`xl-verify-evolve/archive/<skill>/v<旧版本>/`（本轮 15 个被改技能；新增技能无需归档）。

## 回归证据（2026-12-25，无付费）

| 检查 | 结果 |
|---|---|
| `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` | **通过**：46 个齐全（影视 15 + 写作 9 + 主站 7 + 旧版 5 + 画布 8 + 维护 2），全部 ≤4096 bytes，AGENTS.md 总数 / 分组 / description 对齐，STATUS 46 个版本一致 |
| `validate-workorder.mjs data/workorders/ch7_seg02.json` | 通过（schema + route/next 不变量） |
| `verify-workorder.mjs data/workorders/ch7_seg02.json` | 通过，警告 4 项（3 条 clip + 成片保留 AAC 音轨，默认字幕档人工听；与改前一致） |
| check-prompts / check-ambient / check-bridges（ch7_seg02） | pass / skip / skip |
| `new-workorder.mjs --chapter 7 --segment 99 --out temp/xl-fixtures-20261225/wo-init.json` → `validate-workorder` | 建单成功；schema 通过（先暴露 schema `units.minItems:1` 拒空单 → 改 0 后通过）；重复同 id 退出 1；坏 `--aspect` 退出 1 |
| `route-step.mjs`（fixture） | 正常推进 route `unit-plan,firstframe,video-gate,happywan` → 剩 `firstframe,video-gate,happywan`、next 队首；偏离 `--next xl-unit-plan` → route 只剩 `xl-unit-plan`；`--stop` → route/next 空、stage blocked、blockedReason 写入；无 route 文件不动；队首不符退出 2；`next` 与 route 不一致被 validate 拒 |
| `check-role.mjs 林晚` / `all` | 通过（林晚 warn 历史 variant「运动」重复 1 条；all warn 10 条：历史重复 / 8、9 号角色无 lock），exit 0；首版把旧 `assets/characters/` 横向参考图按 3:4 判失败 → 收窄为只查 `assets/role/` 的 3:4 定妆图后通过 |
| `audio-qc.mjs ch7_seg02.json` | subtitle-only → skip（设计如此） |
| `audio-qc.mjs temp/.../wo-native.json`（copy 改 audioPolicy=native-soundscape，量真片） | 量到 u1 −33.2 / u2 −30.1 / u3 −31.6 LUFS（差 3.1 LU warn）、final −31.6 LUFS（<−18 warn）、final peak −5.4 dBFS；exit 0。**未验证 native 真片生成**（descriptor 断点仍在，未花钱） |
| `verify-workorder.mjs temp/.../wo-native.json` | 无政策硬编码（显示 `audioPolicy = native-soundscape` 正常），只差 `xl-ambient-sound` 验声 gates → 1 项 fail（预期） |

## 回归 fixture

`temp/xl-fixtures-20261225/`：`wo-init.json`、`route.json`、`bad-route.json`、`wo-native.json`、`make-fixtures.mjs`。

## 未做 / 留给下一轮

- native-* 音频分支仍未真实付费跑；audio-qc 只在现有静音 / 环境底噪片上验证过分测量与 warn 路径，fail 路径（峰值）靠逻辑与阈值。
- 竖屏变体独立 id / 输出目录：schema id 仍只收 `chN_segSS`，recipe `new-vertical-task` 已标 ⚠ 要求先与用户定变体 id 并扩 schema / 路径（本轮未扩）。
- 「批量调度 / 发布 / BGM」按分析建议不新增技能。
- 未改 OpenTV 服务端 native-audio 名单；未做题材之外的内容。
