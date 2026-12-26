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
