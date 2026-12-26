> 2026-12-26 token 优化：本条从 `AGENTS.md` 原样拆出（未删改）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 目录约定

```text
data/chapters/               正文（json，不改）
data/workorders/             工作单（唯一总线）
data/xl/chN/segSS/           beats.md / prompts.md / voice.md / ambience.md / bridges.md / review.md / gate.md / verify.md
data/xl/roles/               定妆验收记录（xl-role-lock）
data/xl/ledger.csv           台账（xl-production-log）
data/xl/PROGRESS.md          进度表
data/writing/                写作过程稿（brief / draft / revise / check）
assets/role/                 定妆图（3:4）
assets/keyframes/chN/segSS/  首帧 u1_f.png …
assets/renders/chN/segSS/raw/ 5 秒原始片段 u1.mp4 …
assets/renders/chN/          15 秒成片 chN_segSS_15s.mp4 + .ass + _preview.png
assets/manifest.json         角色 / 负向词 / 素材真源
.dsh/skills/xl-*/            49 个小技能（18 影视 + 9 写作 + 7 主站 + 5 旧版 + 8 画布 + 2 技能维护）
.hermes/skills/               Hermes 项目技能层：xl-* 的外链（junction / 硬链接，不复制；`xl-skill-authoring/scripts/sync-hermes-links.mjs` 自动建，`.gitignore` 忽略）
.dsh/skills/_shared/         工作单契约
.dsh/skills/_recipes/        稳定组合
.dsh/skills/_evolution/      STATUS / CHANGELOG
.dsh/skills/_archive/legacy-skills/  已退役的 5 本旧技能（只读，不是 active skill）
```
