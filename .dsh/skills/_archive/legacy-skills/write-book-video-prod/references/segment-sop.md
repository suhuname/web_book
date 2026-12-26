# 单片段出片 SOP（ch5 片段 01 已跑通）

> 目标：把一个 15 秒分镜段，按「首帧 → 图生视频 → 裁切拼接」跑成一条带声音的成片，且**每条单元一次过**。
> 实测成本：**¥0.64/条（4s 480P）**——**默认就用 480P**，768P（¥1.04）只在用户明确批准终版时才用。

## 0. 前置（缺一样就别开始）

| 项 | 状态 |
|---|---|
| 定妆图（3:4） | `assets/role/<角色>_全身*.png`，已登记 manifest |
| 该片段的首帧 | `assets/keyframes/ch<章>/s<段>_u<单元>_f.png`（16:9，1920×1080） |
| shots.json | `data/shots/ch<章>_seg<段>.shots.json` |
| video_gen | `E:\Project\video_gen\main.py`（key 在 `config.local.json`） |
| ffmpeg/ffprobe | PATH 里有，或设 `FFMPEG_BIN` |

> 目录不存在会导致「云端出图成功、本地下载失败」——生成前先 `mkdir`，或直接用下面的脚本（已内置 makedirs）。

## 1. 出首帧（图片阶段，约 ¥0.1/张）

- 尺寸 **1920×1080（16:9）**，与视频输出同比例（i2v 的宽高比跟随首帧，传 ratio 会被忽略）
- 有人物的镜头：**挂两张参考**——`assets/role/林晚_面部_正面.jpg`（锁脸）+ **同服装的全身定妆图**（锁衣服），`ref_mode=character_reference`，ref_strength 0.92–0.96
- 提示词里**逐字重写服装**，并加"服装与参考图完全一致，不得更换上衣"；同一场戏的服装句直接复制，不要重写
- 纯空镜（光、手、道具）：不挂参考，反而更干净
- 提示词骨架：`<风格>，<场景+时间+光位+色调>，<景别>：<一个具体动作或状态>；<服装逐字描述>`

## 2. 写 shots.json（video_gen 的清单）

**从 `data/shots/shots.template.json` 复制**（模板里已写死 `resolution: 480P`），每条单元一个 shot：

```json
{
  "project": "星落之城 第五章 片段01 一道光带",
  "style": "cinematic", "model": "MiniMax-H3-Lite",
  "resolution": "480P", "ratio": "16:9", "duration": 4,
  "shots": [{
    "id": "s01-u1", "title": "光带",
    "description": "固定机位特写，晨光从窗帘缝里漏进来……",
    "soundscape": "清晨的鸟叫、楼下偶尔一辆车经过；林晚（28岁女性，温和克制，普通话）：\"比闹钟早了整整一个小时。\"",
    "music": "none",
    "beats": [{"at": 0, "camera": "固定特写", "action": "浮尘缓慢飘动"}],
    "first_frame": "E:\\Project\\web_book_new\\assets\\keyframes\\ch5\\s01_u1_f.png",
    "duration": 4, "status": "pending"
  }]
}
```

- `"resolution": "480P"`（**默认档**；768P 仅验收/客户版，需用户点头）
- `description` 里**先写镜头语言**（固定机位/中近景缓推/俯拍特写），再写一个主动作
- **`soundscape` 必须包含台词**：`<角色>（<音色描述>）："<台词原话>"`，环境声在前、台词用分号接；画面里说话的人**不许留后期配音**（详见 `dialogue-in-video.md`）
- `music: "none"` 先验证画面与音效
- `character` 可选；图生视频的一致性主要靠首帧，不靠这行

## 3. 先 dry-run，再真跑

```bash
# 报价（不花钱）
E:\Project\.venv\Scripts\python.exe E:\Project\video_gen\main.py batch \
  "E:\Project\web_book_new\data\shots\ch5_seg01.shots.json" --dry-run

# 正式生成（逐条等待，账本写进 video_gen/output）
E:\Project\.venv\Scripts\python.exe E:\Project\video_gen\main.py batch \
  "E:\Project\web_book_new\data\shots\ch5_seg01.shots.json" --budget 8
```

- 预算按 `条数 × ¥0.64`（480P / 4s）预估，`--budget` 卡住本轮总额；**报价单上出现 768P 就是写错了**
- 跑完在 `E:\Project\video_gen\output\` 拿文件，命名形如 `20261117_231126_s01-u1_光带.mp4`

## 4. 归位原始镜头

```powershell
Copy-Item E:\Project\video_gen\output\*_s01-u*_*.mp4 assets\renders\ch5\raw\s01_u1.mp4   # 逐条改名
```

命名规则：`s<段>_u<单元>.mp4`（排序即剪辑顺序）。

## 5. 裁齐 + 拼接（一条命令）

```bash
python tools/stitch-segment.py assets/renders/ch5/raw \
  --out assets/renders/ch5/ch5_seg01_15s.mp4 --per-clip 3
```

- 平台最短 4s、实际返回 **4.46s**，3s 单元一律裁到 3s
- 脚本会复核总时长（5×3 = 15.00s），偏差 >0.1s 报错

## 6. 记账与验收

```bash
node tools/log-attempt.js ch5 s01-u1 --model MiniMax-H3-Lite --dur 4 --res 480P \
  --status pass --reason "生成4.46s，剪辑裁到3s" --file assets/renders/ch5/raw/s01_u1.mp4
```

- 每条单元都要记；失败也记，`--reason` 写清原因（2 次就停手）
- **验收台词**：`ffmpeg -i <段> -af volumedetect -f null NUL` —— 有对白的段平均音量应到 **-30 dB 上下**（只有环境声约 -45~-49 dB）；再抽 3 帧看嘴是否在动
- 交付前看：时长对不对、脸有没有换、有没有多余人物/文字、音画是否同步

## 7. 基线数据

| 项 | 480P（默认档） | 768P（仅验收，需批准） |
|---|---|---|
| 模型 | MiniMax-H3-Lite | 同 |
| 单价 | **¥0.16/秒 → 4s = ¥0.64** | ¥0.26/秒 → 4s = ¥1.04 |
| 输出分辨率 | 待实测（约 832×480） | 实测 1344×768 |
| 返回时长 | 请求 4s → 约 4.46s | 同 |
| 音频 | 原生生成（环境声 + 配乐） | 同 |
| 图生视频 ratio | 忽略传入值，跟随首帧 | 同 |
| 成本参考 | 片段 5 条 **¥3.20**；整章 56 条 ≈ **¥36**；全书 248 条 ≈ **¥159** | 片段 ¥5.20；整章 ≈ ¥58；全书 ≈ ¥258 |

## 8. 已知坑

1. **不写台词＝默片**：`build-shotlist` 会把对白剥掉，若不手动补进 `soundscape`，成片一句人话都没有（ch5 第一版就这样废了 16 段、返工 ¥15.68）。
2. **默认 480P，别顺手写 768P**：模板 `data/shots/shots.template.json` 已写死 480P；dry-run 报价出现 ¥1.04/条就是档位写错了。
3. **首帧要先改成规范名**：生成器输出带 `_20261117_1` 时间戳后缀，而 shots.json 写的是 `s02_u1_f.png`；不改名会整批判失败（dry-run 报 failed 4）。顺序：生成 → 改名 → dry-run。
4. **目录必须先建**：不存在的 `save_dir` 会导致云端出图成功、本地下载全部失败（白花额度）。
5. **3s 单元撞 4s 下限**：要么接受多 1.46s 裁掉，要么把单元时长改成 4s。
6. **16:9 首帧锁不住脸**：躺姿/侧脸 + 宽画幅时，0.9–0.96 的面部参考也会漂。修法：把 3:4 定妆图先 `image_to_image` 成首帧，或改用参考生视频（reference_image）锁人。
7. **首帧会自己改衣服**：文生图首帧常把定妆的白 T 换成米色衬衫；要严格一致就走 image_to_image 或在提示词写死服装。
8. **i2v 忽略 ratio**：首帧不是 16:9 就会出现 7:4/1.8:1 之类的输出，全片首帧统一 1920×1080。
9. **video-gen 没有 MCP**：直接调 `main.py`，别找 MCP 工具。
