# 交稿验收清单（xl-write-check）

## 自动：字数（项目根运行）
```bash
node -e "const fs=require('fs');const t=fs.readFileSync(process.argv[1],'utf8');const n=(t.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g)||[]).length;console.log(n,n>=2000?'PASS':'FAIL')" data/writing/ch40_draft.md
```
- 阈值：**≥2000 中文字**（2026-10-06 起恢复）。
- 若输入是章节 JSON，取 `.content` 再算。

## 自动 / 半自动：格式
```powershell
Select-String -Path data/writing/ch40_draft.md -Pattern '他说|她说|他问|她问' -AllMatches
Select-String -Path data/writing/ch40_draft.md -Pattern '```' -AllMatches
Select-String -Path data/writing/ch40_draft.md -Pattern '^\s*>' -AllMatches
```
- 「他说 / 她说」命中 → 逐条看：引号内转述别人话可保留；旁白归属 → fail。
- ````` 出现 → fail（Markdown 渲染会变代码块）。
- 对话引号必须是 `""`；`「」` 只用于作品名 / 概念标题。
- `> 引用` 不用。
- 对话单独成行 / 成段；每句说话人可辨（具体姓名）。

## 人工：硬项
| 项 | 通过标准 |
|---|---|
| 白描 | 关键对话前后有动作 / 神态 / 停顿 / 环境感官；抽掉台词还能看见人在做什么 |
| 设定 | 人物性格、关系、时间线、地点与 outline / brief 一致 |
| 结尾 | 不是总结句 / 点题句；停在画面，或留钩子 |
| brief | 本章必写情节点、台词、钩子没漏 |
| 字数 | ≥2000 中文字（自动已验） |

## 输出
写 `data/writing/ch{N}_check.md`：每项 `pass|fail` + 证据（行号 / 引用）。全过 → `xl-write-sync`；有 fail → `xl-write-draft` 或 `xl-write-revise`。
