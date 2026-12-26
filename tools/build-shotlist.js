#!/usr/bin/env node
/**
 * 分镜 → 生成单元 shotlist（write-book-video-prod 第 1 步）
 *
 * 用法:
 *   node tools/build-shotlist.js ch5            # 生成草稿 plan + shotlist + prompts
 *   node tools/build-shotlist.js ch5 --force    # 覆盖已存在的 plan（会丢失人工调整，慎用）
 *
 * 输入:
 *   data/storyboard_ch<N>.md     影视化分镜（write-book-storyboard 产出）
 *   assets/manifest.json         素材总账（角色编号 / 统一风格 / 负向词）
 *
 * 输出:
 *   data/shots/ch<N>.plan.json       单元分组（可人工改，改完重跑本脚本）
 *   data/shots/ch<N>.shotlist.json   单元级镜头表（机器读）
 *   data/shots/ch<N>.shotlist.csv    单元级镜头表（人读 / 表格工具）
 *   data/shots/ch<N>.prompts.md      逐单元可复制提示词
 *
 * 规则:
 *   每个 15 秒段拆成「生成单元」= 一个连续镜头，3–9 秒为主；
 *   提示词里剥掉时间码、台词、字幕、音效——那些属于剪辑与配音环节，不属于视频模型。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const raw = (process.argv[2] || '').trim();
const force = process.argv.includes('--force');
const splitFlagged = process.argv.includes('--split-flagged');

if (!raw) {
  console.error('用法: node tools/build-shotlist.js <chN>    例: node tools/build-shotlist.js ch5');
  process.exit(2);
}

const num = raw.replace(/^ch_?/i, '').replace(/\.md$/, '');
const chapterId = 'ch' + num;
const sbPath = path.join(ROOT, 'data', 'storyboard_ch' + num + '.md');
const manifestPath = path.join(ROOT, 'assets', 'manifest.json');
const outDir = path.join(ROOT, 'data', 'shots');

for (const [label, p] of [['分镜文件', sbPath], ['素材总账', manifestPath]]) {
  if (!fs.existsSync(p)) {
    console.error('缺少' + label + ': ' + p);
    process.exit(2);
  }
}

const md = fs.readFileSync(sbPath, 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const warnings = [];
const warn = (m) => warnings.push(m);

// ---------- 头部 ----------
const titleMatch = md.match(/《[^》]*》第([^章]+)章「([^」]+)」/);
const chapterTitle = titleMatch ? '第' + titleMatch[1] + '章 ' + titleMatch[2] : chapterId;
const segCountDeclared = (md.match(/共\s*\**\s*(\d+)\s*个片段/) || [])[1];

// ---------- 片段总表 ----------
const tableSection = (md.split('## 一、片段总表')[1] || '').split(/\n##\s/)[0];
const tableRows = new Map();
for (const line of tableSection.split('\n')) {
  const m = line.match(/^\|\s*(\d{2})\s*\|\s*(\d{2}:\d{2})[–\-](\d{2}:\d{2})\s*\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/);
  if (m) tableRows.set(Number(m[1]), { scene: m[4], node: m[5], lines: m[6] });
}

// ---------- 片段小节 ----------
const sections = [...md.matchAll(/^###\s*片段\s*(\d+)[｜|]\s*(.+?)（(\d{2}:\d{2})[–\-](\d{2}:\d{2})）\s*$/gm)];
if (!sections.length) {
  console.error('分镜里没有找到「### 片段 NN｜标题（00:00–00:15）」小节');
  process.exit(2);
}
if (segCountDeclared && Number(segCountDeclared) !== sections.length) {
  warn('头部声明 ' + segCountDeclared + ' 段，实际解析到 ' + sections.length + ' 段');
}

const segments = [];

for (const sec of sections) {
  const segNo = Number(sec[1]);
  const segTitle = sec[2].trim();
  const bodyStart = sec.index + sec[0].length;
  const nextIndex = md.indexOf('### 片段', bodyStart);
  const body = md.slice(bodyStart, nextIndex < 0 ? undefined : nextIndex);
  const blockMatch = body.match(/```text\n([\s\S]*?)```/);
  if (!blockMatch) {
    warn('片段 ' + segNo + ' 没有找到 ```text 提示词块，已跳过');
    continue;
  }
  const promptRaw = blockMatch[1].replace(/\s+/g, ' ').trim();
  const parsed = parsePrompt(promptRaw);

  const row = tableRows.get(segNo) || { scene: '', node: '', lines: '' };
  segments.push({
    seg: segNo,
    title: segTitle,
    start: sec[3],
    end: sec[4],
    scene: row.scene || guessScene(parsed.prefix) || '未登记场景',
    node: row.node || '',
    prefix: parsed.prefix,
    beats: parsed.beats,
    dialogue: parsed.dialogue,
    subtitles: parsed.subtitles,
    sound: parsed.sound,
    imageRefs: parsed.imageRefs,
  });
}

// ---------- plan（单元分组） ----------
const planPath = path.join(outDir, chapterId + '.plan.json');
let plan;
if (fs.existsSync(planPath) && !force) {
  plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  // 校验 plan 是否覆盖当前分镜（防止分镜改过而 plan 过期）
  const planSegs = new Set(plan.segments.map((s) => s.seg));
  const missing = segments.filter((s) => !planSegs.has(s.seg)).map((s) => s.seg);
  if (missing.length) {
    warn('plan 里缺少片段 ' + missing.join('、') + '，已按默认规则补上');
    for (const s of segments.filter((x) => missing.includes(x.seg))) {
      plan.segments.push({ seg: s.seg, units: defaultUnits(s.beats.length), note: 'auto' });
    }
    plan.segments.sort((a, b) => a.seg - b.seg);
  }
} else {
  plan = {
    chapter: chapterId,
    title: chapterTitle,
    note: 'units = 每一行是一组节拍序号（1 起），一个数组 = 一条生成单元。人工按「一个机位 + 一个主动作」调整后重跑本脚本。',
    segments: segments.map((s) => ({ seg: s.seg, units: defaultUnits(s.beats.length), note: '' })),
  };
}

validatePlan(plan, segments, warn);
if (splitFlagged) {
  let changed = 0;
  for (const p of plan.segments) {
    const seg = segments.find((s) => s.seg === p.seg);
    if (!seg) continue;
    const next = [];
    for (const g of p.units) {
      const beats = g.map((n) => seg.beats[n - 1]).filter(Boolean);
      if (g.length > 1 && hasCut(beats)) {
        g.forEach((n) => next.push([n]));
        changed++;
      } else {
        next.push(g);
      }
    }
    p.units = next;
  }
  if (changed) console.log('已把 ' + changed + ' 条「多机位单元」拆成单节拍单元（仍可在 plan 里人工合并）');
}
fs.writeFileSync(planPath, JSON.stringify(plan, null, 2) + '\n', 'utf8');

// ---------- 组装单元 ----------
const units = [];
for (const seg of segments) {
  const planSeg = plan.segments.find((p) => p.seg === seg.seg);
  if (!planSeg) continue;
  let cursor = 0;
  planSeg.units.forEach((group, idx) => {
    const beats = group.map((n) => seg.beats[n - 1]).filter(Boolean);
    if (!beats.length) return;
    const duration = beats.reduce((sum, b) => sum + b.duration, 0);
    const actions = beats.map((b) => b.action.replace(/[。；;]+$/, '')).filter(Boolean).join('；');
    const dur = duration;
    const unitId = 's' + String(seg.seg).padStart(2, '0') + '-u' + (idx + 1);
    const needsRewrite = hasCut(beats);
    const prompt = buildPrompt(seg, dur, actions);
    if (prompt.length > 180) warn(unitId + ' 提示词 ' + prompt.length + ' 字，超过 180，建议删形容词或再拆一条');
    if (needsRewrite) warn(unitId + ' 合并了多个机位（' + beats.map((b) => b.from + '-' + b.to).join(' + ') + 's），必须改写为一条连续运镜再生成');
    const dialogue = beats.flatMap((b) => b.dialogue);
    const keyBase = 'assets/keyframes/' + chapterId + '/s' + String(seg.seg).padStart(2, '0') + '_u' + (idx + 1);
    units.push({
      unit_id: unitId,
      chapter: chapterId,
      seg: seg.seg,
      seg_title: seg.title,
      unit_in_seg: idx + 1,
      start_in_seg: secToSec(seg.start) + cursor,
      duration: dur,
      model_tier: dur >= 10 ? 'long' : dur >= 6 ? 'standard' : 'short',
      scene: seg.scene,
      image_refs: seg.imageRefs,
      character_refs: seg.imageRefs.map((id) => describeCharacter(id, manifest)),
      prompt,
      prompt_len: prompt.length,
      needs_rewrite: needsRewrite,
      negative: manifest.negative,
      first_frame: keyBase + '_f.png',
      last_frame: keyBase + '_l.png',
      dialogue,
      subtitles: seg.subtitles,
      status: 'todo',
      retries: 0,
      notes: '',
    });
    cursor += duration;
  });
  if (cursor !== 15) warn('片段 ' + seg.seg + ' 的单元时长合计 ' + cursor + ' 秒，应为 15 秒');
}

// ---------- 落盘 ----------
const shotlist = {
  chapter: chapterId,
  title: chapterTitle,
  generated_from: path.relative(ROOT, sbPath).replace(/\\/g, '/'),
  unit_count: units.length,
  total_seconds: units.reduce((s, u) => s + u.duration, 0),
  style: manifest.style,
  negative: manifest.negative,
  units,
};
fs.writeFileSync(path.join(outDir, chapterId + '.shotlist.json'), JSON.stringify(shotlist, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(outDir, chapterId + '.shotlist.csv'), toCsv(units), 'utf8');
fs.writeFileSync(path.join(outDir, chapterId + '.prompts.md'), toPromptsMd(shotlist, segments), 'utf8');

console.log('== ' + chapterId + ' 生成单元草稿 ==');
console.log('章节：' + chapterTitle + '｜片段 ' + segments.length + ' 段｜单元 ' + units.length + ' 条｜合计 ' + shotlist.total_seconds + ' 秒');
const tiers = units.reduce((acc, u) => ((acc[u.model_tier] = (acc[u.model_tier] || 0) + 1), acc), {});
console.log('档位：long(≥10s) ' + (tiers.long || 0) + ' ｜standard(6–9s) ' + (tiers.standard || 0) + ' ｜short(3–5s) ' + (tiers.short || 0));
console.log('输出：');
for (const f of [chapterId + '.plan.json', chapterId + '.shotlist.json', chapterId + '.shotlist.csv', chapterId + '.prompts.md']) {
  console.log('  data/shots/' + f);
}
if (warnings.length) {
  console.log('\n提示（不阻断，但请逐条处理）：');
  warnings.forEach((w) => console.log('  ! ' + w));
}
console.log('\n下一步：审 plan → 补 assets（角色/场景）→ 出关键帧 → node tools/check-assets.js ' + chapterId);

// ---------- 解析 ----------

function parsePrompt(text) {
  const subtitleRe = /字幕(（[^）]*）)?："([^"]*)"/g;
  const subtitles = [];
  let rest = text.replace(subtitleRe, (_, __, s) => {
    subtitles.push(s);
    return '';
  });
  // 拟声词引号（"哗"地、"咔哒"）保留拟声词、去掉引号，避免模型把引号当字幕
  rest = rest.replace(/"([^"]{1,4})"地/g, '$1地');

  const dialogue = [];
  rest = rest.replace(/"([^"]{1,200})"/g, (_, q) => {
    if (q.trim().length >= 2) dialogue.push(q.trim());
    return '';
  });

  const soundMatch = rest.match(/音效：([^。]*)。?/);
  const sound = soundMatch ? soundMatch[1].trim() : '';
  if (soundMatch) rest = rest.replace(soundMatch[0], '');

  const markRe = /([0-9]{1,2})-([0-9]{1,2})秒[：:]/g;
  const marks = [...rest.matchAll(markRe)];
  const beats = [];
  if (marks.length) {
    for (let i = 0; i < marks.length; i++) {
      const start = marks[i].index + marks[i][0].length;
      const end = i + 1 < marks.length ? marks[i + 1].index : rest.length;
      beats.push({
        from: Number(marks[i][1]),
        to: Number(marks[i][2]),
        duration: Number(marks[i][2]) - Number(marks[i][1]),
        action: cleanText(rest.slice(start, end)),
        dialogue: [],
      });
    }
  }
  const prefix = cleanText(rest.slice(0, marks.length ? marks[0].index : rest.length));
  const imageRefs = [...new Set((text.match(/图片(\d+)/g) || []).map((x) => x.replace('图片', '')))];

  // 台词按出现顺序分配到所处节拍（粗粒度：整段的台词挂在所有含引号的节拍上）
  if (dialogue.length) {
    beats.forEach((b) => {
      b.dialogue = [];
    });
    // 重新扫一遍原始 rest，按节拍位置找引号
    for (let i = 0; i < marks.length; i++) {
      const start = marks[i].index;
      const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
      const slice = text.slice(start, end);
      const ds = [...slice.matchAll(/"([^"]{1,200})"/g)].map((m) => m[1].trim()).filter((s) => s.length >= 2);
      const local = ds.filter((d) => dialogue.includes(d));
      beats[i].dialogue = local;
    }
  }

  return { prefix, beats, dialogue, subtitles, sound, imageRefs };
}

function cleanText(t) {
  return t
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[；;，,。\s]+/, '')
    .replace(/[；;，,、\s]+$/, '')
    .trim();
}

function defaultUnits(beatCount) {
  const groups = [];
  let i = 1;
  while (i <= beatCount) {
    const remain = beatCount - i + 1;
    const take = remain >= 4 ? 2 : remain === 3 ? 2 : remain === 2 ? 2 : 1;
    groups.push(Array.from({ length: take }, (_, k) => i + k));
    i += take;
  }
  return groups;
}

function validatePlan(plan, segments, warn) {
  const beatCounts = new Map(segments.map((s) => [s.seg, s.beats.length]));
  for (const p of plan.segments) {
    const n = beatCounts.get(p.seg);
    if (!n) continue;
    const flat = p.units.flat();
    const sorted = [...flat].sort((a, b) => a - b);
    const expected = Array.from({ length: n }, (_, i) => i + 1);
    if (JSON.stringify(sorted) !== JSON.stringify(expected)) {
      warn('片段 ' + p.seg + ' 的 plan 节拍覆盖不完整（应 1–' + n + '，实际 ' + flat.join(',') + '）');
    }
  }
}

// 合并单元里，第二条节拍是否换了机位（= 真切镜）——以景别词开头，或出现闪回/切镜
function hasCut(beats) {
  const CAMERA_START = /^\s*(大特写|特写|近景|中景|全景|远景|广角|长焦|俯拍|仰拍)/;
  return beats.length > 1 && beats.slice(1).some((b) => CAMERA_START.test(b.action) || /闪回|切到|切回|转场/.test(b.action));
}

function detectShot(text) {  const hit = text.match(/(大特写|特写|近景|中景|全景|远景|广角|长焦|仰拍|俯拍|跟拍|手持|慢镜|缓推|横移)/g);
  return hit ? [...new Set(hit)].slice(0, 2).join('＋') : '';
}

function describeCharacter(id, mf) {
  const c = mf.characters && mf.characters[id];
  return c ? '图片' + id + ' ' + c.name : '图片' + id + '（未登记，需在 manifest 补角色）';
}

function guessScene(prefix) {
  const keys = Object.keys((manifest.scenes || {}));
  for (const k of keys) if (prefix.includes(k)) return k;
  return '';
}

function buildPrompt(seg, duration, actions) {
  const style = manifest.style || '都市电影实拍，电影感写实，35mm胶片质感，浅景深，电影级宽银幕画幅';
  const scene = sceneLight(seg.prefix);
  const chars = seg.imageRefs.map((id) => describeCharacter(id, manifest)).join('；');
  const parts = [duration + '秒，' + style];
  if (scene) parts.push(scene);
  if (chars) parts.push(chars);
  if (actions) parts.push(actions);
  parts.push('人物与服装以参考图为准，单条镜头不切镜');
  return parts.join('。').replace(/。。+/g, '。').replace(/^。|。$/g, '') + '。';
}

function sceneLight(prefix) {
  const styleTokens = ['都市电影实拍', '电影感写实', '35mm胶片质感', '浅景深', '电影级宽银幕画幅'];
  let s = prefix.split('。')[0] || '';
  s = s.replace(/^[\d.]+秒/, '');
  for (const t of styleTokens) s = s.replace(new RegExp('，?' + t), '');
  return s.replace(/^[，、\s]+/, '').replace(/[，、\s]+$/, '').trim();
}

function secToSec(hhmm) {
  const [m, s] = hhmm.split(':').map(Number);
  return m * 60 + s;
}

function toCsv(units) {
  const cols = ['unit_id', 'chapter', 'seg', 'unit_in_seg', 'duration', 'model_tier', 'scene', 'character_refs', 'prompt_len', 'needs_rewrite', 'prompt', 'negative', 'first_frame', 'last_frame', 'dialogue', 'status', 'retries', 'notes'];
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join(' / ') : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [cols.join(',')];
  for (const u of units) {
    lines.push(cols.map((c) => esc(u[c])).join(','));
  }
  return '\ufeff' + lines.join('\n') + '\n';
}

function toPromptsMd(shotlist, segments) {
  const out = [];
  out.push('# ' + chapterId + ' 生成单元提示词（' + shotlist.title + '）');
  out.push('');
  out.push('> 共 ' + shotlist.unit_count + ' 条单元，合计 ' + shotlist.total_seconds + ' 秒。每条单元 = 一个连续镜头。');
  out.push('> 台词不进提示词正文，但**必须写进 shots.json 的 soundscape**，由视频模型直接说出来（不做后期配音）。');
  out.push('> 写法：`<角色>（<音色描述>）："台词原话"`，环境声在前、分号接；只有画外音/旁白留后期。');
  out.push('> 字幕仍后期贴，音效随 soundscape 一起给。');
  out.push('> 负向词（所有平台通用）：' + shotlist.negative);
  out.push('');
  for (const seg of segments) {
    const us = shotlist.units.filter((u) => u.seg === seg.seg);
    if (!us.length) continue;
    out.push('## 片段 ' + String(seg.seg).padStart(2, '0') + '｜' + seg.title + '（' + seg.start + '–' + seg.end + '）');
    out.push('');
    out.push('场景：' + seg.scene + '｜参考图：' + (seg.imageRefs.length ? seg.imageRefs.map((id) => describeCharacter(id, manifest)).join('、') : '无（纯空镜）'));
    if (seg.dialogue.length) out.push('本段台词（按顺序，分配到具体单元见下）：' + seg.dialogue.map((d) => '"' + d + '"').join(' '));
    if (seg.subtitles.length) out.push('字幕（后期贴）：' + seg.subtitles.map((d) => '"' + d + '"').join(' '));
    out.push('');
    for (const u of us) {
      out.push('### ' + u.unit_id + '｜' + u.duration + '秒｜' + u.model_tier + (u.needs_rewrite ? '｜⚠ 需改写为一条连续运镜' : ''));
      out.push('');
      out.push('- 首帧：`' + u.first_frame + '`' + (u.duration >= 6 ? '（建议同时出尾帧：`' + u.last_frame + '`）' : ''));
      if (u.dialogue.length) {
        out.push('- 台词（写进 soundscape，由模型说）：' + u.dialogue.map((d) => '"' + d + '"').join(' '));
      }
      out.push('');
      out.push('```text');
      out.push(u.prompt);
      out.push('```');
      out.push('');
    }
  }
  return out.join('\n');
}
