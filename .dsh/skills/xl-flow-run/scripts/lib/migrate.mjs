// xl-flow-run migrate-v5：把 v3 工作单/提示词脚本化升级到 v5（旁白与手机消息只上字幕、不念）。
// 以 ch14 v5b convert-v5b 为源规则收编，支持 narration-only + narration/spoken + narration/message 混合。
// 只改 prompts/notes/params.subtitleConvention/字幕消息显示格式；不动台词原文、首帧、旧成本。写前备份，dry-run 只报计划。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { flowDir } from './qc.mjs';

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NARR_VOICE_RE = /旁白，沉稳清晰的叙述声，音高中等，标准普通话，语速平稳，音量中等。画外旁白，叙述者声音，不是任何角色；画面中人物嘴唇闭合、不对口型：“[^”]*”\s*/g;
const VOICE_BANS = ['旁白', '叙述者', '手机消息语音', '本人念出', '本音念出', '念出自己发出的消息'];

function splitVoiceBlocks(voice) {
  const blocks = []; let pos = 0;
  while (pos < voice.length) {
    const q = voice.indexOf('：“', pos);
    if (q < 0) { const rest = voice.slice(pos).trim(); if (rest) blocks.push({ text: rest, hasQuote: false }); break; }
    const end = voice.indexOf('”', q + 2);
    if (end < 0) throw new Error('voice 段引号不成对');
    blocks.push({ text: voice.slice(pos, end + 1).trim(), quote: voice.slice(q + 2, end), hasQuote: true });
    pos = end + 1;
  }
  return blocks;
}

function stripVoice(prompt, bannedTexts) {
  const vi = prompt.indexOf('人物说话声：');
  if (vi < 0) return { prompt, changed: false, removedBlocks: 0, remainingVoice: false };
  const si = prompt.indexOf(' 音效：', vi);
  if (si < 0) throw new Error('prompt 结构异常：缺「 音效：」');
  let head = prompt.slice(0, vi).trimEnd();
  const voice = prompt.slice(vi + '人物说话声：'.length, si).trim();
  const sfx = prompt.slice(si).trim();
  const blocks = splitVoiceBlocks(voice);
  const banned = new Set(bannedTexts);
  const kept = blocks.filter((b) => !(b.hasQuote && banned.has(b.quote)));
  const removedBlocks = blocks.length - kept.length;
  let out;
  if (!kept.length) {
    head = head.replace(/、不对口型/g, '').replace(/ {2,}/g, ' ').trim();
    out = (head + ' 全程无人物说话声，无人声。 ' + sfx).replace(/ {2,}/g, ' ').trim();
  } else {
    const v = kept.map((b) => b.text).join(' ').replace(/ {2,}/g, ' ').trim();
    out = (head + ' 人物说话声：' + v + ' ' + sfx).replace(/ {2,}/g, ' ').trim();
  }
  return { prompt: out, changed: out !== prompt, removedBlocks, remainingVoice: kept.length > 0 };
}

export function convertPromptText(prompt, bannedTexts) {
  let r = stripVoice(prompt, bannedTexts);
  let out = r.prompt;
  for (const t of bannedTexts) out = out.split(t).join('');
  // 删除旁白/消息句之后可能留下成对空引号或双空格
  out = out.replace(/“\s*”/g, '').replace(/ {2,}/g, ' ').trim();
  return { ...r, prompt: out };
}

function convertPromptsMd(md, wo, narration, messages) {
  md = md.replace(/\r\n/g, '\n');
  const lines = md.split('\n');
  let changedRows = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('|')) continue;
    const cells = lines[i].split('|');
    if (cells.length < 7) continue;
    const speaker = (cells[2] || '').trim();
    if (speaker === '旁白') {
      cells[5] = ' 后期字幕（只上字幕，不念） ';
      lines[i] = cells.join('|'); changedRows++;
    } else if (/消息/.test(speaker)) {
      const rawText = (cells[3] || '').trim();
      const d = messages.find((m) => m.text === rawText);
      if (d) {
        cells[4] = ` ${d.speaker}：${d.text} `;
        cells[5] = ' 后期字幕（只上字幕，不念） ';
        lines[i] = cells.join('|'); changedRows++;
      }
    }
  }
  md = lines.join('\n');
  // 15 秒提示词：删旁白/消息行 + 删对应声线块
  const startRe = /^##\s*15\s*秒提示词[^\n]*\n+/m;
  const m = startRe.exec(md);
  if (!m) throw new Error('prompts.md 缺「## 15 秒提示词」');
  const contentStart = m.index + m[0].length;
  const nextH = md.indexOf('\n## ', contentStart);
  const contentEnd = nextH < 0 ? md.length : nextH;
  let fifteen = md.slice(contentStart, contentEnd).trim();
  for (const d of narration) fifteen = fifteen.replace(new RegExp(`[ \\t]*[｜|]?[ \\t]*旁白：「${esc(d.text)}」`, 'g'), '');
  for (const d of messages) fifteen = fifteen.replace(new RegExp(`[ \\t]*[｜|]?[ \\t]*${esc(d.speaker)}[·・]?手机消息：「${esc(d.text)}」`, 'g'), '');
  const conv = convertPromptText(fifteen, [...narration.map((d) => d.text), ...messages.map((d) => d.text)]);
  fifteen = conv.prompt;
  for (const t of [...narration.map((d) => d.text), ...messages.map((d) => d.text)]) if (fifteen.includes(t)) throw new Error('prompts.md 15 秒提示词仍含旁白/消息原文: ' + t.slice(0, 30));
  if (narration.length && VOICE_BANS.some((b) => fifteen.includes(b))) throw new Error('prompts.md 15 秒提示词仍含旁白/消息朗读字样');
  md = md.slice(0, contentStart) + fifteen + '\n' + md.slice(contentEnd);
  // 声音段：机械改为 v5 说明
  const sndAt = md.indexOf('## 声音');
  if (sndAt < 0) throw new Error('prompts.md 缺「## 声音」');
  const kinds = [...(wo.units || []).flatMap((u) => (u.dialogues || []).map((d) => d.kind || 'spoken'))];
  const cnt = (k) => kinds.filter((x) => x === k).length;
  const parts = [];
  if (cnt('narration')) parts.push(`旁白 ${cnt('narration')} 条只上字幕【…】、不念（5 秒/15 秒 prompt 已去原文与声线句）`);
  if (cnt('message')) parts.push(`手机消息 ${cnt('message')} 条只上字幕「发送者：原文」、不念（prompt 已去原文与朗读句）`);
  if (cnt('spoken')) parts.push(`现场对白 ${cnt('spoken')} 条保留固定声线短语 + 逐字原文（干声无回音）`);
  if (cnt('inner')) parts.push(`内心独白 ${cnt('inner')} 条沿用 v3（v5 继承）固定声线 + 内心独白声线原句 + 原文，画外闭唇不对口型`);
  const tail = [
    '## 声音（prompt 软约束；v5，2026-12-27 由 v3 机械转换）', '',
    `- ${parts.join('；')}。`,
    '- v5：`kind:"narration"` 旁白只上字幕【…】，不写进 prompt、不念、不验声；`kind:"message"` 手机消息只上字幕「发送者：原文」，不写进 prompt、不念。',
    '- 现场对白干声无回音；内心独白回音/混响明显更重属角色声线；negative 含「背景音乐、配乐、BGM」，不压回音。',
    '- audioPolicy 仍 subtitle-only；成片保留 HappyWan 原带音轨，不另配乐。', '',
  ].join('\n');
  md = md.slice(0, sndAt) + tail;
  return { md, changedRows };
}

function convertBeats(beats, wo) {
  beats = beats.replace(/\r\n/g, '\n'); let hit = 0;
  const kinds = [...(wo.units || []).flatMap((u) => (u.dialogues || []).map((d) => d.kind || 'spoken'))];
  const cnt = (k) => kinds.filter((x) => x === k).length;
  const parts = [];
  if (cnt('spoken')) parts.push('现场对白保留（固定声线 + 逐字正文，干声无回音 + 后期字幕，不加括号）。');
  if (cnt('inner')) parts.push('内心独白沿用 v3（v5 继承）：固定声线 + 内心独白声线原句，画外念出 + 后期字幕（…）。');
  if (cnt('narration')) parts.push('旁白只上字幕【…】、不念（不写进 prompt、不进 voiceCast / 验声），保持显示时段。');
  if (cnt('message')) parts.push('手机消息只上字幕「发送者：原文」、不念（不写进 prompt、不验声）。');
  parts.push('无背景音乐。');
  const lines = beats.split('\n').map((line) => {
    if (!line.startsWith('- 呈现：')) return line;
    hit++; return '- 呈现（v5，2026-12-27 转换）：' + parts.join('');
  });
  if (hit !== 1) throw new Error('beats.md 呈现行数量=' + hit);
  return lines.join('\n');
}

function rewriteWorkorder(wo, opts) {
  if (wo.params?.subtitleConvention === 'v5') return { skip: true, reason: 'already v5' };
  if (wo.params?.subtitleConvention !== 'v3') throw new Error('不是 v3（subtitleConvention=' + (wo.params?.subtitleConvention || '无') + '）');
  if (wo.params.audioPolicy !== 'subtitle-only') throw new Error('audioPolicy 非 subtitle-only，不自动转');
  if (!['units', 'frames', 'gate'].includes(wo.stage)) throw new Error('stage=' + wo.stage + ' 不支持迁移（只处理 units/frames/gate 未花视频钱阶段）');
  const w = JSON.parse(JSON.stringify(wo));
  w.params.subtitleConvention = 'v5';
  const summary = { narr: 0, inner: 0, spoken: 0, msg: 0, removedVoiceBlocks: 0, units: [] };
  for (const u of w.units || []) {
    const narr = (u.dialogues || []).filter((d) => d.kind === 'narration');
    const msg = (u.dialogues || []).filter((d) => d.kind === 'message');
    const inner = (u.dialogues || []).filter((d) => d.kind === 'inner');
    const spoken = (u.dialogues || []).filter((d) => (d.kind || 'spoken') === 'spoken');
    summary.narr += narr.length; summary.inner += inner.length; summary.spoken += spoken.length; summary.msg += msg.length;
    if (narr.length || msg.length) {
      const c = convertPromptText(u.prompt, [...narr.map((d) => d.text), ...msg.map((d) => d.text)]);
      u.prompt = c.prompt; summary.removedVoiceBlocks += c.removedBlocks;
      for (const d of [...narr, ...msg]) if (u.prompt.includes(d.text)) throw new Error(`${wo.id}/${u.id}: prompt 仍含 ${d.kind} 原文`);
      if (narr.length && /旁白|叙述者/.test(u.prompt)) throw new Error(`${wo.id}/${u.id}: prompt 仍含旁白/叙述者`);
      if (msg.length && /手机消息语音|本人念出|本音念出|念出自己发出的消息/.test(u.prompt)) throw new Error(`${wo.id}/${u.id}: prompt 仍含消息朗读句`);
      if (!u.prompt.includes('音效：')) throw new Error(`${wo.id}/${u.id}: prompt 丢了音效`);
      if (msg.length) {
        // 手机消息 v4/v5：subtitle 与 subtitleTimings 加发送者前缀（只上字幕、不念）
        for (const d of msg) {
          const shown = `${d.speaker}：${d.text}`;
          u.subtitle = u.subtitle.split(d.text).join(shown).replace(new RegExp(`${esc(d.speaker)}：${esc(d.speaker)}：`, 'g'), `${d.speaker}：`).replace(`${d.speaker}：${shown}`, shown);
          u.subtitleTimings = (u.subtitleTimings || []).map((t) => {
            if (t && (/消息/.test(t.speaker || '') || t.text === d.text)) return { ...t, kind: 'message', sender: d.speaker, text: d.text, displayText: shown };
            return t;
          });
        }
        if (!msg.every((d) => u.subtitle.includes(`${d.speaker}：${d.text}`))) throw new Error(`${wo.id}/${u.id}: subtitle 缺发送者前缀`);
      }
      u.notes = (u.notes || '').replace(/旁白（画外音、嘴唇闭合、不对口型）/g, '旁白只上字幕、不念（v5）').replace(/旁白（画外音）/g, '旁白只上字幕、不念（v5）').replace(/手机消息由[^。]*念出/g, '手机消息只上字幕、不念（v5）').replace(/、不对口型/g, '');
      u.notes += `｜v5 转换：旁白 ${narr.length} / 消息 ${msg.length} 只上字幕；prompt 去原文与朗读句`;
    }
    for (const d of spoken) if (!u.prompt.includes(d.text)) throw new Error(`${wo.id}/${u.id}: spoken 原文被误删`);
    for (const d of inner) if (!u.prompt.includes(d.text)) throw new Error(`${wo.id}/${u.id}: inner 原文被误删`);
    if (wo.stage === 'gate') u.status = 'frame_ready';
    summary.units.push({ unit: u.id, narr: narr.length, inner: inner.length, spoken: spoken.length, msg: msg.length, promptChanged: true });
  }
  w.checks = Array.isArray(w.checks) ? w.checks : [];
  const now = new Date().toISOString();
  w.checks.push({ id: `v5-convert-${w.id}-${Date.now().toString(36)}`, gate: 'xl-unit-plan', at: now, status: 'pass', detail: `xl-flow-run migrate-v5：${JSON.stringify(summary).slice(0, 500)}` });
  if (wo.stage === 'gate') {
    w.checks.push({ id: `v5-gate-source-${w.id}-${Date.now().toString(36)}`, gate: 'xl-video-gate', at: now, status: 'pass', detail: 'v5 转换后沿用 accepted 首帧（不重做不改图）；需再跑 flow gate 机械闸。' });
    w.stage = 'frames';
    w.route = ['xl-video-gate', 'xl-happywan', 'xl-clip-review', 'xl-stitch', 'xl-production-log', 'xl-verify-evolve'];
    w.next = ['xl-video-gate'];
  }
  w.updatedAt = now;
  return { skip: false, wo: w, summary };
}

export function runMigrateV5({ root, woPath, wo, dryRun = false }) {
  if (wo.params?.subtitleConvention === 'v5') return { ok: true, stage: 'migrate-v5', skipped: true, idempotent: true, note: 'already v5' };
  if (wo.params?.subtitleConvention !== 'v3') return { ok: false, stage: 'migrate-v5', issues: ['不是 v3：' + (wo.params?.subtitleConvention || '无')] };
  let conv;
  try { conv = rewriteWorkorder(wo); } catch (e) { return { ok: false, stage: 'migrate-v5', issues: [String(e.message || e)] }; }
  const newWo = conv.wo;
  const mdPath = path.join(root, 'data/xl', `ch${wo.chapter}`, `seg${String(wo.segment).padStart(2, '0')}`, 'prompts.md');
  const beatsPath = path.join(mdPath.replace(/prompts\.md$/, 'beats.md'));
  const composePath = path.join(mdPath.replace(/prompts\.md$/, 'compose.md'));
  if (!fs.existsSync(mdPath)) return { ok: false, stage: 'migrate-v5', issues: ['缺 prompts.md: ' + path.relative(root, mdPath)] };
  const narr = (wo.units || []).flatMap((u) => (u.dialogues || []).filter((d) => d.kind === 'narration'));
  const msg = (wo.units || []).flatMap((u) => (u.dialogues || []).filter((d) => d.kind === 'message'));
  let mdConv, beats;
  try { mdConv = convertPromptsMd(fs.readFileSync(mdPath, 'utf8'), wo, narr, msg); beats = convertBeats(fs.readFileSync(beatsPath, 'utf8'), wo); }
  catch (e) { return { ok: false, stage: 'migrate-v5', issues: [String(e.message || e)] }; }
  // 逐 unit 15 秒 prompt 也重写一次（prompts.md 的 15 秒提示词是整段，不是 unit.prompt）
  if (dryRun) return { ok: true, stage: 'migrate-v5', dryRun: true, applied: false, wouldChange: { units: conv.summary.units.length, narr: conv.summary.narr, msg: conv.summary.msg, inner: conv.summary.inner, spoken: conv.summary.spoken, removedVoiceBlocks: conv.summary.removedVoiceBlocks, promptsMdChangedRows: mdConv.changedRows, v3ToV5: true }, units: conv.summary.units, warnings: [] };
  const fd = flowDir(root, wo.id); const backupDir = path.join(fd, 'backup', `pre-migrate-v5-${stamp()}`); fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(woPath, path.join(backupDir, path.basename(woPath)));
  fs.copyFileSync(mdPath, path.join(backupDir, 'prompts.md'));
  fs.copyFileSync(beatsPath, path.join(backupDir, 'beats.md'));
  if (fs.existsSync(composePath)) fs.copyFileSync(composePath, path.join(backupDir, 'compose.md'));
  fs.writeFileSync(woPath, JSON.stringify(newWo, null, 2) + '\n', 'utf8');
  fs.writeFileSync(mdPath, mdConv.md, 'utf8');
  fs.writeFileSync(beatsPath, beats, 'utf8');
  if (fs.existsSync(composePath)) {
    const comp = fs.readFileSync(composePath, 'utf8');
    if (!comp.includes('## v5 转换')) fs.writeFileSync(composePath, comp.trimEnd() + `\n\n## v5 转换（2026-12-27）\n- xl-flow-run migrate-v5：params.subtitleConvention=v3→v5；旁白/手机消息只上字幕、不念；prompt 去原文与朗读句。\n- stage=${newWo.stage}；route=${JSON.stringify(newWo.route)}；next=${JSON.stringify(newWo.next)}。\n`, 'utf8');
  }
  Object.assign(wo, newWo);
  const cp = spawnSync(process.execPath, [path.join(root, '.dsh/skills/xl-storyboard-prompts/scripts/check-prompts.mjs'), woPath], { cwd: root, encoding: 'utf8', windowsHide: true });
  const last = String(cp.stdout || '').trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] || '';
  return { ok: cp.status === 0, stage: 'migrate-v5', applied: true, backup: path.relative(root, backupDir).replace(/\\/g, '/'), counts: { narr: conv.summary.narr, msg: conv.summary.msg, inner: conv.summary.inner, spoken: conv.summary.spoken, removedVoiceBlocks: conv.summary.removedVoiceBlocks }, checkPrompts: { exit: cp.status, last }, issues: cp.status === 0 ? [] : [String(cp.stdout || cp.stderr || '').slice(-1000)] };
}
