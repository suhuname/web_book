#!/usr/bin/env node
// xl-verify-evolve 通用全链验证器（无依赖）：按工作单自己的 params 判画幅 / 音频策略，不再只认 ch7_seg02。
// 用法: node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/<id>.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateWorkorder } from './validate-workorder.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const woArg = process.argv[2] || 'data/workorders/ch7_seg02.json';
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);

const errors = [];
const oks = [];
const warns = [];
const ok = (s) => oks.push(s);
const fail = (s) => errors.push(s);
const warn = (s) => warns.push(s);
const abs = (p) => path.isAbsolute(p) ? p : path.join(ROOT, p);
const exists = (p) => !!p && fs.existsSync(abs(p));
const n = (v) => Number(v);
// v3 内心独白「疑似预叙 / 全知」措辞：只 warn（语义要人判），不直接判错
const SUSPECT_INNER = /那时的[我她他]|还不知道|仍不知道|并不知道|殊不知|谁也不知道|谁都不知道|没人知道|谁也没想到|没人想到|多年[之以]?后|后来才|从此|注定|终将|必将|即将|将会|将要|最后一次|她不知道|他不知道|往后的日子/;
// v3 内心独白「疑似人物当前状态 / 动作描写」措辞：只 warn；这类描写按规则属旁白
const SUSPECT_STATE = /眼眶|红了眼|眼睛(红|酸|湿)|鼻(子|尖)(一酸|发酸|酸)|声音(发颤|颤抖|抖)|颤抖|发抖|哆嗦|心跳|呼吸|喘了口气|喉咙(发紧|发干)|眼泪|泪水|泪光|脸红|脸一红|发烫|攥紧|握紧|咬(了咬|紧)嘴唇|嘴唇(发颤|颤抖)|低下头|抬起头|别过脸|转过身/;

function probe(file) {
  try {
    const out = execFileSync(process.env.FFPROBE_PATH || 'ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration,size,format_name:stream=codec_type,codec_name,width,height,r_frame_rate,duration',
      '-of', 'json', abs(file),
    ], { encoding: 'utf8', windowsHide: true });
    return JSON.parse(out);
  } catch (e) {
    return { error: String(e.message || e).slice(0, 400) };
  }
}
function videoStreams(p) { return (p.streams || []).filter((s) => s.codec_type === 'video'); }
function audioStreams(p) { return (p.streams || []).filter((s) => s.codec_type === 'audio'); }
function fpsOf(s) { const f = s.r_frame_rate ? s.r_frame_rate.split('/') : ['0']; return n(f[0]) / n(f[1] || 1); }

const ASPECT = {
  '16:9': { w: 854, h: 480, ratio: 16 / 9 },
  '9:16': { w: 480, h: 854, ratio: 9 / 16 },
  '1:1': { w: 480, h: 480, ratio: 1 },
};

if (!fs.existsSync(woPath)) { console.error('缺工作单: ' + woPath); process.exit(2); }
let wo;
try { wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { console.error('工作单不是合法 JSON: ' + e.message); process.exit(2); }
let schema;
try { schema = JSON.parse(fs.readFileSync(path.join(ROOT, '.dsh', 'skills', '_shared', 'workorder.schema.json'), 'utf8')); }
catch (e) { console.error('读不了 workorder.schema.json: ' + e.message); process.exit(2); }

// ---- 结构：schema + route/next 不变量 ----
const structErrors = validateWorkorder(wo, schema);
if (structErrors.length) { structErrors.forEach((e) => fail('schema: ' + e)); }
else ok('schema + route/next 不变量通过');

// ---- 顶层 ----
for (const key of ['schemaVersion', 'id', 'chapter', 'segment', 'stage', 'params', 'units', 'frames', 'clips', 'attempts', 'costUsd', 'budgetUsd', 'checks', 'next']) {
  if (!(key in wo)) fail('缺顶层字段: ' + key);
}
if (wo.schemaVersion !== 1) fail('schemaVersion 不是 1');
const expectId = `ch${wo.chapter}_seg${String(wo.segment).padStart(2, '0')}`;
if (wo.id !== expectId) fail(`id ${wo.id} 与 chapter/segment 不符（应为 ${expectId}）`);
if (!wo.updatedAt) warn('updatedAt 为空');
if (wo.source?.chapterFile && !exists(wo.source.chapterFile)) warn('source.chapterFile 不存在: ' + wo.source.chapterFile);

// ---- params / 价格档 ----
const p = wo.params || {};
const convention = p.subtitleConvention;
const v5 = convention === 'v5'; // v5 继承 v4；旁白也改为只上字幕、不念
const v4 = convention === 'v4' || v5; // v4 继承 v3 的括号 / 旁白；手机消息改为只上字幕（发送者：原文）
const v2 = convention === 'v2' || convention === 'v3' || v4; // v2 起的括号 / 手机消息归属规则
const v3 = convention === 'v3' || v4; // v3 起的旁白规则
// 用户点名局部返工：units[].subtitleConvention 可覆盖整个工作单的缺省约定（未写 = 继承 params）
const convFlags = (c) => ({
  v5: c === 'v5',
  v4: c === 'v4' || c === 'v5',
  v2: c === 'v2' || c === 'v3' || c === 'v4' || c === 'v5',
  v3: c === 'v3' || c === 'v4' || c === 'v5',
});
const flagsOfUnit = (u) => convFlags((u && u.subtitleConvention) || convention);
if (p.videoModel !== 'opendesign:happywan-lite') fail('视频模型不是最低价档 HappyWan Lite: ' + p.videoModel);
else ok('视频模型 = opendesign:happywan-lite（最低价档）');
if (p.resolution !== '480p') fail('分辨率不是 480p: ' + p.resolution); else ok('分辨率 = 480p');
if (p.durationSec !== 5) fail('单元时长不是 5 秒: ' + p.durationSec); else ok('单元时长 = 5 秒');
const aspect = ASPECT[p.aspectRatio];
if (!aspect) fail('不支持的画幅: ' + p.aspectRatio); else ok(`画幅 = ${p.aspectRatio}（期望 ${aspect.w}×${aspect.h}）`);
const policy = p.audioPolicy;
if (!['subtitle-only', 'native-dialogue', 'native-soundscape', 'native-audio'].includes(policy)) fail('未知 audioPolicy: ' + policy);
else ok(`audioPolicy = ${policy}`);
const wantsDialogue = policy === 'native-dialogue' || policy === 'native-audio';
const wantsAmbient = policy === 'native-soundscape' || policy === 'native-audio';
if (p.maxRetriesPerUnit !== 2) warn('maxRetriesPerUnit 不是 2: ' + p.maxRetriesPerUnit);

// ---- units ----
const units = Array.isArray(wo.units) ? wo.units : [];
if (units.length !== 3) fail('units 不是 3 条: ' + units.length); else ok('units = 3 条');
let cursor = 0;
let total = 0;
let clipsWithAudio = 0;
for (let i = 0; i < units.length; i++) {
  const u = units[i];
  const tag = `u${i + 1}`;
  const { v5, v4, v2, v3 } = flagsOfUnit(u); // 该 unit 自己的字幕约定（缺省继承 params）
  if (u.id !== tag) fail(`units[${i}].id 不是 ${tag}: ${u.id}`);
  if (u.index !== i + 1) fail(`${tag}.index 不是 ${i + 1}`);
  if (n(u.durationSec) !== 5) fail(`${tag}.durationSec 不是 5: ${u.durationSec}`);
  if (Math.abs(n(u.startSec) - cursor) > 1e-6) fail(`${tag}.startSec=${u.startSec} 不接上一条 ${cursor}`);
  if (Math.abs(n(u.endSec) - n(u.startSec) - 5) > 1e-6) fail(`${tag} end-start != 5`);
  cursor = n(u.endSec);
  total += n(u.durationSec);
  if (!u.prompt || u.prompt.length < 80) fail(`${tag}.prompt 缺失或过短`);
  if (!u.action || u.action.length < 8) fail(`${tag}.action 缺失或过短`);
  if (!u.shot) fail(`${tag}.shot 为空`);
  if ((u.dialogues || []).length && !(u.subtitle || '').length) fail(`${tag} 有台词但没填 subtitle`);
  for (const [j, d] of (u.dialogues || []).entries()) {
    if (!d || d.kind !== 'inner') continue;
    const ptxt = u.prompt || '';
    if (typeof d.text !== 'string' || !d.text.includes('我')) fail(`${tag}.dialogues[${j}] 内心独白不是第一人称（缺「我」）`);
    if (typeof u.subtitle !== 'string' || !u.subtitle.includes(d.text || '')) fail(`${tag}.dialogues[${j}] 内心独白原文没进 subtitle`);
    if (!d.text || !ptxt.includes(d.text)) fail(`${tag}.dialogues[${j}] 内心独白原文没进 prompt`);
    if (!/内心独白/.test(ptxt)) fail(`${tag} prompt 没写「内心独白」`);
    if (!/(画外|内心声)/.test(ptxt)) fail(`${tag} prompt 的内心独白没写画外音 / 内心声`);
    if (!/(嘴唇|嘴不动|不开口|闭着嘴)/.test(ptxt)) fail(`${tag} prompt 的内心独白没写嘴唇闭合、不对口型`);
    if (!/(回音|混响|回声)/.test(ptxt)) fail(`${tag} prompt 的内心独白没写更重的回音 / 混响`);
    if (!/(更轻|更内收|气声)/.test(ptxt)) fail(`${tag} prompt 的内心独白没写与现场对白有别的声线（更轻 / 更内收 / 气声）`);
    if (v3) {
      const hit = String(d.text || '').match(SUSPECT_INNER);
      if (hit) warn(`${tag}.dialogues[${j}] 内心独白含疑似预叙 / 全知措辞「${hit[0]}」——请按归属四问复核；未发生或人物不知道的应改 kind:"narration"（旁白）: ${d.text}`);
      const hitState = String(d.text || '').match(SUSPECT_STATE);
      if (hitState) warn(`${tag}.dialogues[${j}] 内心独白含疑似人物当前状态 / 动作描写「${hitState[0]}」——按 v3 规则这类描述属旁白（kind:"narration"），请复核: ${d.text}`);
    }
  }
  for (const [j, d] of (u.dialogues || []).entries()) {
    if (!d || d.kind !== 'narration') continue;
    const ptxt = u.prompt || '';
    if (!v3) fail(`${tag}.dialogues[${j}] kind:"narration" 旁白只用于 v3 起的单（params.subtitleConvention="v3"/"v4"/"v5"）`);
    if (d.speaker !== '旁白') fail(`${tag}.dialogues[${j}] 旁白 speaker 固定写「旁白」: ${d.speaker}`);
    if (typeof d.text !== 'string' || !d.text) fail(`${tag}.dialogues[${j}] 旁白没写原文`);
    if (v3) {
      if (typeof u.subtitle !== 'string' || !u.subtitle.includes(`【${d.text || ''}】`)) fail(`${tag}.dialogues[${j}] v3 旁白字幕必须用全角方头括号包住：【${d.text}】`);
      const tim = Array.isArray(u.subtitleTimings) ? u.subtitleTimings : [];
      if (tim.length && typeof d.text === 'string' && !tim.some((t) => t && typeof t.text === 'string' && t.text.includes(`【${d.text}】`))) fail(`${tag}.dialogues[${j}] v3 subtitleTimings[].text 旁白也要用【】包住`);
    }
    if (v5) {
      if (d.text && ptxt.includes(d.text)) fail(`${tag}.dialogues[${j}] v5 旁白只上字幕：旁白原文不要进 15 秒 prompt（模型会读）`);
      if (/旁白|叙述者/.test(ptxt)) fail(`${tag}.dialogues[${j}] v5 旁白只上字幕、不念：15 秒 prompt 不要写「旁白 / 叙述者」声线句`);
      if (d.delivery) fail(`${tag}.dialogues[${j}] v5 旁白只上字幕：不写 delivery、不进 voiceCast、不验声`);
    } else {
      if (!d.text || !ptxt.includes(d.text)) fail(`${tag}.dialogues[${j}] 旁白原文没进 prompt`);
      if (!/旁白/.test(ptxt)) fail(`${tag} prompt 没写「旁白」画外音`);
      if (!/画外/.test(ptxt)) fail(`${tag} prompt 的旁白没写画外音`);
      if (!/(叙述者|不是任何角色)/.test(ptxt)) fail(`${tag} prompt 的旁白要写明叙述者 / 不是任何角色`);
      if (!/(不对口型|嘴唇闭合|嘴唇静止)/.test(ptxt)) fail(`${tag} prompt 的旁白要写不对口型`);
    }
  }
  if (v2) {
    const msgKinds = (u.dialogues || []).filter((d) => d && d.kind === 'message').length;
    if (!v4) {
      if (msgKinds === 0 && /手机消息/.test(u.prompt || '')) fail(`${tag} prompt 有「手机消息」语音但 dialogues[] 没有 kind:"message"（v2 要求手机消息 kind 不是 "message"）`);
      const msgMarkers = ((u.prompt || '').match(/手机消息语音/g) || []).length;
      if (msgMarkers > msgKinds) fail(`${tag} prompt 有 ${msgMarkers} 条「手机消息语音」但 dialogues[] 只有 ${msgKinds} 条 kind:"message"（v2 要求手机消息 kind 不是 "message"）`);
    } else if (/手机消息语音|本人念出|本音念出|念出自己发出的消息/.test(u.prompt || '')) {
      fail(`${tag} prompt 还写着手机消息朗读句：v4 手机消息只上字幕、不念`);
    }
    if (msgKinds === 0 && (u.subtitleTimings || []).some((t) => t && /消息/.test(t.speaker || ''))) fail(`${tag}.subtitleTimings 有消息行但 dialogues[] 没有 kind:"message"（v2 要求手机消息 kind 不是 "message"）`);
    for (const t of (u.subtitleTimings || [])) {
      if (t && /消息/.test(t.speaker || '') && !(u.dialogues || []).some((d) => d && d.text === t.text && d.kind === 'message')) {
        fail(`${tag}.subtitleTimings 消息行「${t.speaker}」没有对应的 kind:"message"（v2 要求手机消息 kind 不是 "message"）`);
      }
    }
    for (const [j, d] of (u.dialogues || []).entries()) {
      if (!d) continue;
      if (d.kind === 'inner') {
        if (typeof d.text === 'string' && !(u.subtitle || '').includes(`（${d.text}）`)) fail(`${tag}.dialogues[${j}] v2 内心独白字幕必须用全角括号包住：（${d.text}）`);
        const tim = Array.isArray(u.subtitleTimings) ? u.subtitleTimings : [];
        if (tim.length && typeof d.text === 'string' && !tim.some((t) => t && typeof t.text === 'string' && t.text.includes(`（${d.text}）`))) fail(`${tag}.dialogues[${j}] v2 subtitleTimings[].text 内心独白也要用全角括号包住`);
      } else if (d.kind === 'message') {
        if (typeof u.subtitle !== 'string' || !u.subtitle.includes(d.text || '')) fail(`${tag}.dialogues[${j}] 手机消息原文没进 subtitle`);
        if (typeof u.subtitle === 'string' && d.text && u.subtitle.includes(`（${d.text}）`)) fail(`${tag}.dialogues[${j}] 手机消息字幕不加括号（括号只给内心独白）`);
        const ptxt = u.prompt || '';
        if (v4) {
          if (!d.speaker || /[·・(（]消息[)）]?$/.test(d.speaker)) fail(`${tag}.dialogues[${j}] v4 手机消息 speaker 写发送者本人名（不带「消息」后缀）: ${d.speaker}`);
          const shown = `${d.speaker}：${d.text}`;
          if (typeof u.subtitle !== 'string' || !u.subtitle.includes(shown)) fail(`${tag}.dialogues[${j}] v4 手机消息字幕要写「发送者：原文」：${shown}`);
          const tim = Array.isArray(u.subtitleTimings) ? u.subtitleTimings : [];
          if (tim.length && !tim.some((t) => t && t.kind === 'message' && t.sender === d.speaker && String(t.displayText || t.text || '').includes(shown))) fail(`${tag}.dialogues[${j}] v4 subtitleTimings 消息条要 kind:"message"、sender:"${d.speaker}"、displayText:"${shown}"`);
          if (d.text && ptxt.includes(d.text)) fail(`${tag}.dialogues[${j}] v4 手机消息只上字幕：消息原文不要进 15 秒 prompt（模型会读）`);
        } else {
          if (!d.speaker || !ptxt.includes(d.speaker)) fail(`${tag}.dialogues[${j}] 手机消息 prompt 没写发送者 ${d.speaker}`);
          if (!d.text || !ptxt.includes(d.text)) fail(`${tag}.dialogues[${j}] 手机消息原文没进 prompt`);
          if (!/手机消息/.test(ptxt)) fail(`${tag} prompt 没写「手机消息」语音`);
          if (!/画外/.test(ptxt)) fail(`${tag} prompt 的手机消息没写画外音（发送者本音念出）`);
          if (!/(念出|读出)/.test(ptxt)) fail(`${tag} prompt 的手机消息没写发送者「念出」`);
          if (/无语音|消息字幕/.test(ptxt)) fail(`${tag} prompt 还写着「无语音 / 消息字幕」：v2 手机消息必须由发送者本音念出`);
        }
      } else if (d.speaker && /消息/.test(d.speaker)) {
        fail(`${tag}.dialogues[${j}] 像手机消息但 kind 不是 "message"（v2 要求 kind:"message"，speaker 写发送者本人名）`);
      }
    }
  }
  if (u.status !== 'pass') fail(`${tag}.status 不是 pass: ${u.status}`);
  if (n(u.attemptCount) < 1) fail(`${tag}.attemptCount 未记录`);
  if (n(u.attemptCount) > 3) fail(`${tag}.attemptCount=${u.attemptCount} > 3（超 2 次重试）`);
  if (wantsDialogue && (u.dialogues || []).length && u.generateAudio !== true) fail(`${tag} 有台词但 generateAudio 不是 true（${policy}）`);
  if (wantsAmbient && u.soundscape && u.generateAudio !== true) fail(`${tag} 有 soundscape 但 generateAudio 不是 true（${policy}）`);
  if (!exists(u.framePath)) fail(`${tag}.framePath 不存在: ${u.framePath}`);
  if (!exists(u.clipPath)) fail(`${tag}.clipPath 不存在: ${u.clipPath}`);
  // frame probe
  if (exists(u.framePath)) {
    const fp = probe(u.framePath);
    if (fp.error) fail(`${tag} 首帧 ffprobe 失败: ${fp.error}`);
    else {
      const s = videoStreams(fp)[0] || {};
      const ratio = s.width && s.height ? s.width / s.height : 0;
      if (!aspect || Math.abs(ratio - aspect.ratio) > 0.03) fail(`${tag} 首帧不是 ${p.aspectRatio}: ${s.width}x${s.height}`);
      else ok(`${tag} 首帧 ${s.width}x${s.height}（${p.aspectRatio}）存在`);
    }
  }
  // clip probe
  if (exists(u.clipPath)) {
    const cp = probe(u.clipPath);
    if (cp.error) fail(`${tag} clip ffprobe 失败: ${cp.error}`);
    else {
      const s = videoStreams(cp)[0] || {};
      const dur = n(cp.format?.duration);
      if (dur < 4.99) fail(`${tag} clip 时长不足 5s: ${dur}`);
      if (aspect && (Math.min(s.width || 0, s.height || 0) !== 480 || Math.abs((s.width / s.height) - aspect.ratio) > 0.03)) {
        fail(`${tag} clip 不是 480p ${p.aspectRatio}: ${s.width}x${s.height}`);
      }
      if (!cp.error && dur >= 4.99) ok(`${tag} clip ${s.width}x${s.height} ${dur.toFixed(3)}s`);
      const audios = audioStreams(cp);
      if (audios.length) {
        clipsWithAudio++;
        ok(`${tag} 原带音轨 ${audios.map((a) => a.codec_name).join(',')}（subtitle-only 也须保留到成片）`);
      } else if (policy !== 'subtitle-only') fail(`${tag} clip 没有音轨（audioPolicy=${policy}）`);
    }
  }
}
if (Math.abs(total - 15) > 1e-6) fail('单元时长合计不是 15 秒: ' + total); else ok('3 × 5s = 15s，时间码连续');
const anyV5 = v5 || units.some((u) => u && u.subtitleConvention === 'v5');
if (anyV5 && (Array.isArray(wo.voiceCast) ? wo.voiceCast : []).some((c) => c && c.speaker === '旁白')) {
  fail('v5 旁白只上字幕、不念：voiceCast 不要写旁白声线');
}

// ---- frames / clips / attempts / cost ----
const frames = Array.isArray(wo.frames) ? wo.frames : [];
const clips = Array.isArray(wo.clips) ? wo.clips : [];
const attempts = Array.isArray(wo.attempts) ? wo.attempts : [];
for (let i = 0; i < units.length; i++) {
  const tag = `u${i + 1}`;
  if (!frames.some((f) => f.unit === tag)) fail(`frames[] 缺 ${tag}`);
  if (!clips.some((c) => c.unit === tag && c.status === 'pass')) fail(`clips[] 缺 ${tag} 的 pass 记录`);
}
const attemptCost = attempts.reduce((s, a) => s + (n(a.costUsd) || 0), 0);
const cost = n(wo.costUsd) || 0;
if (Math.abs(attemptCost - cost) > 0.00051) fail(`costUsd=${cost} 与 attempts 合计 ${attemptCost.toFixed(4)} 不一致`);
else ok(`costUsd=${cost.toFixed(4)} 与 attempts 合计一致（${attempts.length} 条尝试）`);
if (cost > n(wo.hardCapUsd) + 1e-9) fail(`已花 $${cost} 超 hardCapUsd $${wo.hardCapUsd}`);
else ok(`已花 $${cost} ≤ hardCapUsd $${wo.hardCapUsd}（预算 $${wo.budgetUsd}）`);
if (units.length === 3) {
  const videoAttempts = attempts.filter((a) => a.kind === 'clip' && a.status === 'success').length;
  if (videoAttempts < 3) fail(`成功的视频 attempt 少于 3 条: ${videoAttempts}`);
}

// ---- checks ----
const checks = Array.isArray(wo.checks) ? wo.checks : [];
for (const gate of ['xl-video-gate', 'xl-clip-review', 'xl-stitch']) {
  const c = checks.find((x) => x.gate === gate && x.status === 'pass');
  if (!c) fail(`checks[] 缺 ${gate} 的 pass 记录`);
  else ok(`checks: ${gate} pass`);
}
if (wantsDialogue && !checks.some((x) => x.gate === 'xl-dialogue-voice' && x.status === 'pass')) fail('native 对白策略缺 checks gate=xl-dialogue-voice 的 pass（验声）');
if (wantsAmbient && !checks.some((x) => x.gate === 'xl-ambient-sound' && x.status === 'pass')) fail('native 环境音策略缺 checks gate=xl-ambient-sound 的 pass（验声）');
const bridges = Array.isArray(wo.bridges) ? wo.bridges : [];
if (bridges.length) {
  if (!bridges.every((b) => b.status === 'pass')) fail('bridges[] 有未 pass 的接缝');
  else ok(`bridges = ${bridges.length} 道，全部 pass`);
  if (!checks.some((x) => x.gate === 'xl-clip-bridge' && x.status === 'pass')) fail('有 bridges[] 但缺 checks gate=xl-clip-bridge 的 pass');
}
const verifyCheck = checks.find((x) => x.gate === 'xl-verify-evolve' && x.status === 'pass');
if (!verifyCheck) warn('尚未写 xl-verify-evolve 的 checks pass（验证通过后再补）');

// ---- deliverables ----
const seg = `ch${wo.chapter}_seg${String(wo.segment).padStart(2, '0')}`;
const derived = {
  finalPath: `assets/renders/ch${wo.chapter}/${seg}_15s.mp4`,
  subtitlePath: `assets/renders/ch${wo.chapter}/${seg}_15s.ass`,
  previewPath: `assets/renders/ch${wo.chapter}/${seg}_15s_preview.png`,
};
const dl = wo.deliverables || {};
const finalRel = dl.finalPath || derived.finalPath;
const assRel = dl.subtitlePath || derived.subtitlePath;
const prevRel = dl.previewPath || derived.previewPath;
if (!exists(finalRel)) fail('缺成片: ' + finalRel);
else {
  const fp = probe(finalRel);
  if (fp.error) fail('成片 ffprobe 失败: ' + fp.error);
  else {
    const s = videoStreams(fp)[0] || {};
    const dur = n(fp.format?.duration);
    if (Math.abs(dur - 15) > 0.05) fail(`成片时长 ${dur} 不是 15.000±0.05`);
    else ok(`成片时长 ${dur.toFixed(3)}s`);
    if (aspect && (s.width !== aspect.w || s.height !== aspect.h)) fail(`成片不是 ${aspect.w}×${aspect.h}: ${s.width}x${s.height}`);
    else if (aspect) ok(`成片 ${aspect.w}×${aspect.h}`);
    if (Math.abs(fpsOf(s) - 24) > 0.01) warn(`成片 fps=${s.r_frame_rate}，期望 24`);
    else ok('成片 24fps');
    ok('成片编码 ' + s.codec_name);
    const fa = audioStreams(fp);
    if (clipsWithAudio > 0 && !fa.length) fail('成片没有音轨：原带 clip 有音轨，不能 -an 丢掉（2026-12-25 纠偏：不加背景音乐 ≠ 静音）');
    else if (policy !== 'subtitle-only' && !fa.length) fail('成片没有音轨（audioPolicy=' + policy + '）');
    else if (fa.length) ok(`成片音轨 ${fa[0].codec_name}${fa[0].channels ? ' ' + fa[0].channels + 'ch' : ''}（保留原带，不另配乐）`);
  }
}
if (!exists(assRel)) fail('缺字幕 .ass: ' + assRel);
if (!exists(prevRel)) fail('缺字幕预览图: ' + prevRel);
if (exists(assRel)) {
  const ass = fs.readFileSync(abs(assRel), 'utf8');
  if (!/\d:\d{2}:\d{2}\.\d{2}(,|$)/m.test(ass)) fail('.ass 时间不是两位厘秒');
  if (aspect && !new RegExp('PlayResX:\\s*' + aspect.w).test(ass)) warn('.ass PlayResX 与成片宽度不一致');
  const dlg = (ass.match(/^Dialogue:/gm) || []).length;
  ok(`.ass 有 ${dlg} 条字幕`);
  // ASS 的硬换行 \N 只是显示层（长字幕换行不改 dialogues.text / subtitleTimings.text）；比对文字时去掉
  const plainAss = ass.replace(/\{[^}]*\}/g, '').replace(/\\N/g, '');
  for (const u of units) {
    const f = flagsOfUnit(u); // 每个 unit 按自己的约定核 ASS（局部返工可能混用 v3 / v5）
    if (!f.v2) continue;
    for (const [j, d] of (u.dialogues || []).entries()) {
      if (d && d.kind === 'inner' && d.text && !plainAss.includes(`（${d.text}）`)) fail(`.ass 内心独白字幕没带全角括号（${u.id}.dialogues[${j}]）`);
      if (d && d.kind === 'message' && d.text && plainAss.includes(`（${d.text}）`)) fail(`.ass 手机消息字幕不应加括号（${u.id}.dialogues[${j}]）`);
      if (f.v4 && d && d.kind === 'message' && d.text && !plainAss.includes(`${d.speaker}：${d.text}`)) fail(`.ass 手机消息字幕缺「发送者：原文」前缀（${u.id}.dialogues[${j}]）`);
      if (f.v3 && d && d.kind === 'narration' && d.text && !plainAss.includes(`【${d.text}】`)) fail(`.ass 旁白字幕没带全角方头括号（${u.id}.dialogues[${j}]）`);
    }
  }
}

// ---- stage / next / route ----
if (!['stitched', 'logged', 'verified'].includes(wo.stage)) fail('stage 还没到 stitched/logged/verified: ' + wo.stage);
else ok('stage = ' + wo.stage);
if (!Array.isArray(wo.next) || wo.next.length !== 0) fail('next 不是 []（交付后应为空）: ' + JSON.stringify(wo.next));
else ok('next = []');
if (Array.isArray(wo.route) && wo.route.length) fail('交付后 route 应已消费完: ' + JSON.stringify(wo.route));

// ---- report ----
console.log(`== verify-workorder: ${wo.id} (${wo.title || ''}) ==`);
for (const s of oks) console.log('  ✔ ' + s);
for (const s of warns) console.log('  ⚠ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(`\n${errors.length ? '结论：未通过（' + errors.length + ' 项）' : '结论：通过'}` + `（警告 ${warns.length} 项）`);
process.exit(errors.length ? 1 : 0);
