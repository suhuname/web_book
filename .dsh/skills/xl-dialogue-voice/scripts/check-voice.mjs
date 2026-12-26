#!/usr/bin/env node
// xl-dialogue-voice 静态闸门：只读工作单与 voice.md，不调模型、不花钱
// 用法: node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs data/workorders/<id>.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const woArg = process.argv[2] || 'data/workorders/ch7_seg02.json';
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
const errors = [];
const oks = [];
const ok = (s) => oks.push(s);
const fail = (s) => errors.push(s);

const readText = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
const abs = (p) => path.isAbsolute(p) ? p : path.join(ROOT, p);

if (!fs.existsSync(woPath)) {
  console.error('缺工作单: ' + woPath);
  process.exit(2);
}
let wo;
try {
  wo = JSON.parse(readText(woPath));
} catch (e) {
  console.error('工作单不是合法 JSON: ' + e.message);
  process.exit(2);
}

const units = Array.isArray(wo.units) ? wo.units : [];
const v5 = wo.params?.subtitleConvention === 'v5';
const v4 = wo.params?.subtitleConvention === 'v4' || v5;
for (const u of units) {
  for (const [j, d] of (u.dialogues || []).entries()) {
    if (d && d.kind !== undefined && d.kind !== 'spoken' && d.kind !== 'inner' && d.kind !== 'message' && d.kind !== 'narration') {
      fail(`${u.id || '(无 id)'}.dialogues[${j}].kind 只能是 spoken / inner / message / narration（当前 ${d.kind}）`);
    }
    if (v4 && d && d.kind === 'message' && d.delivery) {
      fail(`${u.id || '(无 id)'}.dialogues[${j}] v4 手机消息只上字幕（发送者：原文），不写 delivery、不进 voiceCast、不验声`);
    }
    if (v5 && d && d.kind === 'narration' && d.delivery) {
      fail(`${u.id || '(无 id)'}.dialogues[${j}] v5 旁白只上字幕（【原文】），不写 delivery、不进 voiceCast、不验声`);
    }
  }
}
const isVoiced = (d) => d && nonEmpty(d.text) && !(v4 && d.kind === 'message') && !(v5 && d.kind === 'narration');
const dialogueUnits = units.filter((u) => (u.dialogues || []).some(isVoiced));

console.log('== check-voice: ' + (wo.id || '(无 id)') + ' ==');
if (!dialogueUnits.length) {
  console.log('  本段无人物台词，不需要 xl-dialogue-voice。');
  console.log('\n结论：跳过（无台词）');
  process.exit(0);
}

// 1) audio policy / 开关
const policy = wo.params?.audioPolicy;
if (policy !== 'native-dialogue' && policy !== 'native-audio') {
  fail(`params.audioPolicy 不是 native-dialogue / native-audio（当前 ${policy}）；默认字幕档不该加载本技能`);
} else ok('audioPolicy = ' + policy);
const hasSoundscape = units.some((u) => u && u.soundscape && typeof u.soundscape === 'object');
if (hasSoundscape && policy !== 'native-audio') {
  fail('本段已有 soundscape（环境音）：audioPolicy 必须是 native-audio，环境音由 xl-ambient-sound 负责');
}

// 2) voiceCast
const castById = new Map();
const castBySpeaker = new Map();
const cast = Array.isArray(wo.voiceCast) ? wo.voiceCast : [];
if (!cast.length) fail('缺 voiceCast[]：先写角色声线卡');
for (const [i, c] of cast.entries()) {
  const tag = `voiceCast[${i}]`;
  for (const k of ['speaker', 'voiceId', 'timbre', 'pitch', 'accent', 'baselinePace', 'baselineVolume']) {
    if (!nonEmpty(c?.[k])) fail(`${tag} 缺 ${k}`);
  }
  if (!nonEmpty(c?.speaker) || !nonEmpty(c?.voiceId)) continue;
  if (castById.has(c.voiceId) && castById.get(c.voiceId).speaker !== c.speaker) {
    fail(`${tag} voiceId ${c.voiceId} 被多个角色复用`);
  }
  if (castBySpeaker.has(c.speaker) && castBySpeaker.get(c.speaker) !== c.voiceId) {
    fail(`${tag} 同一角色 ${c.speaker} 出现多个 voiceId`);
  }
  castById.set(c.voiceId, c);
  castBySpeaker.set(c.speaker, c.voiceId);
}
if (cast.length && !errors.some((e) => e.startsWith('voiceCast['))) ok(`voiceCast ${cast.length} 条（角色 ↔ voiceId 一致）`);
if (v5 && cast.some((c) => c && c.speaker === '旁白')) fail('v5 旁白只上字幕、不念：voiceCast 不要写旁白声线');

// 3) delivery 字段 + 报价/引号/窗口
const REQUIRED_DELIVERY = ['voiceId', 'emotion', 'intensity', 'intent', 'pace', 'volume', 'vocalType', 'cue'];
const usedVoiceIds = new Set();
let lineCount = 0;
for (const u of units) {
  const uid = u.id || '(无 id)';
  const ds = (u.dialogues || []).filter(isVoiced);
  if (!ds.length) continue;
  if (u.generateAudio !== true) fail(`${uid} 有台词但 generateAudio 不是 true`);
  else ok(`${uid} generateAudio = true`);

  const wins = [];
  for (const [j, d] of ds.entries()) {
    lineCount += 1;
    const tag = `${uid}.dialogues[${j}]`;
    const dv = d.delivery;
    if (!dv || typeof dv !== 'object') {
      fail(`${tag} 缺 delivery（逐句表演卡）`);
      continue;
    }
    for (const k of REQUIRED_DELIVERY) {
      if (!nonEmpty(dv[k])) fail(`${tag}.delivery 缺 ${k}`);
    }
    if (nonEmpty(dv.voiceId)) {
      usedVoiceIds.add(dv.voiceId);
      const c = castById.get(dv.voiceId);
      if (!c) fail(`${tag}.delivery.voiceId ${dv.voiceId} 不在 voiceCast`);
      else if (c.speaker !== d.speaker) fail(`${tag} 说话人 ${d.speaker} 与 voiceId ${dv.voiceId} 的声线卡 ${c.speaker} 不符`);
      if (castBySpeaker.get(d.speaker) && castBySpeaker.get(d.speaker) !== dv.voiceId) {
        fail(`${tag} 说话人 ${d.speaker} 应固定用 ${castBySpeaker.get(d.speaker)}，不是 ${dv.voiceId}`);
      }
    }
    const a = Number(dv.startSec), b = Number(dv.endSec);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b <= a || b > Number(u.durationSec) + 1e-9) {
      fail(`${tag} 时段不合法: ${dv.startSec}–${dv.endSec}s（应 0 ≤ start < end ≤ ${u.durationSec}）`);
    } else {
      wins.push({ a, b, j });
    }
    if (nonEmpty(dv.cue)) {
      if (!dv.cue.includes(d.speaker)) fail(`${tag}.delivery.cue 没写说话人 ${d.speaker}`);
      const quoteForms = [`“${d.text}”`, `「${d.text}」`, `『${d.text}』`, `"${d.text}"`];
      if (!quoteForms.some((s) => dv.cue.includes(s))) fail(`${tag}.delivery.cue 没有用引号包住逐字原句：${d.text}`);
      if (!nonEmpty(u.prompt) || !u.prompt.includes(dv.cue)) fail(`${tag}.delivery.cue 原文没有进 ${uid}.prompt`);
      if (d.kind === 'inner') {
        if (!dv.cue.includes('内心独白')) fail(`${tag}.delivery.cue 是内心独白（kind:"inner"），要写明「内心独白」`);
        if (!/(画外|内心声)/.test(dv.cue)) fail(`${tag}.delivery.cue 内心独白要写明「画外音 / 内心声」`);
        if (!/(嘴唇|嘴不动|不开口|闭着嘴)/.test(dv.cue)) fail(`${tag}.delivery.cue 内心独白要写明嘴唇闭合、不对口型`);
        if (!/(回音|混响|回声)/.test(dv.cue)) fail(`${tag}.delivery.cue 内心独白要写回音 / 混响（比对白更重）`);
        if (!/(更轻|更内收|气声)/.test(dv.cue)) fail(`${tag}.delivery.cue 内心独白声线要与现场对白有区别（更轻 / 更内收 / 气声）`);
      }
      if (d.kind === 'message') {
        if (!dv.cue.includes('消息')) fail(`${tag}.delivery.cue 是手机消息（kind:"message"），要写明「消息」`);
        if (!/画外/.test(dv.cue)) fail(`${tag}.delivery.cue 手机消息要写发送者画外音`);
        if (!/(本人|发送者)/.test(dv.cue)) fail(`${tag}.delivery.cue 手机消息要写发送者本人念出`);
        if (!/(念出|读出)/.test(dv.cue)) fail(`${tag}.delivery.cue 手机消息要写「念出 / 读出」`);
        if (/内心独白声线/.test(dv.cue)) fail(`${tag}.delivery.cue 手机消息用发送者平时声线（干声无回音），不要套内心独白声线`);
      }
      if (d.kind === 'narration') {
        if (!dv.cue.includes('旁白')) fail(`${tag}.delivery.cue 是旁白（kind:"narration"），要写明「旁白」`);
        if (!/画外/.test(dv.cue)) fail(`${tag}.delivery.cue 旁白要写明「画外」`);
        if (!/(叙述者|不是任何角色)/.test(dv.cue)) fail(`${tag}.delivery.cue 旁白要写明「叙述者 / 不是任何角色」`);
        if (!/(不对口型|嘴唇闭合|嘴唇静止)/.test(dv.cue)) fail(`${tag}.delivery.cue 旁白要写明「不对口型」`);
        if (/内心独白声线/.test(dv.cue)) fail(`${tag}.delivery.cue 旁白用独立旁白声线（干声无回音），不要套内心独白声线`);
      }
    }
    if (!d.speaker) fail(`${tag} 缺 speaker`);
  }
  wins.sort((x, y) => x.a - y.a);
  for (let n = 1; n < wins.length; n++) {
    if (wins[n].a < wins[n - 1].b - 1e-9) fail(`${uid} 台词时段重叠: #${wins[n - 1].j} 与 #${wins[n].j}`);
  }
}
if (lineCount && !errors.some((e) => e.includes('delivery'))) ok(`${lineCount} 句台词的 delivery 齐全、时段合法、cue 已进 prompt`);

// 4) voice.md
const voiceRel = wo.source?.voiceFile;
if (!nonEmpty(voiceRel)) {
  fail('缺 source.voiceFile（应指向数据目录下的 voice.md）');
} else {
  const vp = abs(voiceRel);
  if (!fs.existsSync(vp)) fail('voice.md 不存在: ' + voiceRel);
  else {
    const md = readText(vp);
    for (const id of usedVoiceIds) if (!md.includes(id)) fail(`voice.md 没写 voiceId ${id}`);
    const speakers = new Set(dialogueUnits.flatMap((u) => (u.dialogues || []).filter(isVoiced).map((d) => d.speaker)).filter(Boolean));
    for (const s of speakers) if (!md.includes(s)) fail(`voice.md 没写说话人 ${s}`);
    ok('voice.md 存在，覆盖本段用到的 speaker 与 voiceId');
  }
}

for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(errors.length ? `\n结论：未通过（${errors.length} 项）` : '\n结论：通过（静态；仍需 OpenTV descriptor 探测 + 生成后验声）');
process.exit(errors.length ? 1 : 0);
