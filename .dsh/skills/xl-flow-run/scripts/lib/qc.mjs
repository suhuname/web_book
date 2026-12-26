// 固定验收表（xl-flow-run audio-qc / status --qc / 字幕校时共用）：
// - qc-spec.json 是唯一阈值真源；rubricVersion 改变 → qc-cache 旧结论自动失效。
// - 按 artifact SHA-256 缓存同一字节的结论，不重复抽听/测量。
// - STT 缓存按 clip 哈希存 temp/xl-flow/cache/stt|vad/<sha>.json，可给 subtitles 阶段复用。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FLOW_SCRIPTS = path.resolve(__dirname, '..');
export const SPEC_PATH = path.resolve(FLOW_SCRIPTS, '..', 'references', 'qc-spec.json');
export const PY_HELPER = path.join(FLOW_SCRIPTS, 'py', 'flow_audio.py');

export const pad2 = (v) => String(v).padStart(2, '0');
export const sha256File = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export const readJsonSafe = (p, def = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { return def; } };
export function loadSpec(root) { return JSON.parse(fs.readFileSync(path.join(root, '.dsh/skills/xl-flow-run/references/qc-spec.json'), 'utf8').replace(/^\uFEFF/, '')); }
export function dimsForAspect(aspect) { if (aspect === '9:16') return { w: 480, h: 854 }; if (aspect === '1:1') return { w: 480, h: 480 }; return { w: 854, h: 480 }; }
export const flowDir = (root, id) => path.join(root, 'temp', 'xl-flow', id);
export const sttCachePath = (root, sha, mode = 'stt') => path.join(root, 'temp', 'xl-flow', 'cache', mode, `${sha}.json`);
export function qcJsonPath(root, id) { return path.join(flowDir(root, id), 'qc.json'); }

export function findSttPython(root) {
  const env = process.env.XL_STT_PYTHON;
  const cands = [env, path.join(root, 'temp', 'xl-batch', 'stt-venv', 'Scripts', 'python.exe'), 'python'].filter(Boolean);
  for (const c of cands) {
    if (c === 'python' || fs.existsSync(c)) {
      const r = spawnSync(c, ['-c', 'import faster_whisper,numpy'], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: '' }, windowsHide: true });
      if (r.status === 0) return c;
    }
  }
  return null;
}

export function ffprobe(file) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,pix_fmt', '-of', 'json', file], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }));
  const v = (j.streams || []).find((s) => s.codec_type === 'video') || {};
  const a = (j.streams || []).find((s) => s.codec_type === 'audio') || {};
  return { duration: Number(j.format?.duration), width: v.width, height: v.height, codec: v.codec_name, fps: v.r_frame_rate, pixFmt: v.pix_fmt, audioCodec: a.codec_name || null, audioChannels: a.channels ?? null, audioSampleRate: a.sample_rate ? Number(a.sample_rate) : null };
}

export function measureEbu(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-filter_complex', 'ebur128=peak=true', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], { encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  const log = (r.stderr || '') + (r.stdout || '');
  const pos = log.lastIndexOf('Summary:');
  const tail = pos >= 0 ? log.slice(pos) : log;
  const im = tail.match(/Integrated loudness:\s*\r?\n\s*I:\s*(-?[\d.]+)\s*LUFS/);
  const pm = tail.match(/True peak:\s*\r?\n\s*Peak:\s*(-?[\d.]+)\s*dBFS/);
  if (!im || !pm) return { error: 'ebur128 无 Summary（exit ' + r.status + '）' };
  return { I: Number(im[1]), truePeak: Number(pm[1]) };
}
export function meanVolumeDb(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'volumedetect', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  const m = /mean_volume:\s*(-?[\d.]+)\s*dB/.exec(r.stderr || '');
  return m ? Number(m[1]) : null;
}

const cleanText = (s) => String(s || '').replace(/[【】（）()「」《》〈〉“”‘’"'，。！？、；：…—\-\s,.!?;:·]/g, '');
function lcsLen(a, b) {
  if (!a.length || !b.length) return 0;
  let prev = new Uint16Array(b.length + 1), cur = new Uint16Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    [prev, cur] = [cur, prev];
  }
  const v = prev[b.length]; cur.fill(0); prev.fill(0);
  return v;
}
export function textHit(expectText, sttText) {
  const e = cleanText(expectText), s = cleanText(sttText);
  const l = lcsLen(e, s);
  return { lcs: l, expectedChars: e.length, sttChars: s.length, coverage: e.length ? +(l / e.length).toFixed(3) : 1, precision: s.length ? +(l / s.length).toFixed(3) : 0 };
}

function getWav(root, clipAbs, sha) {
  const dir = path.join(root, 'temp', 'xl-flow', 'cache', 'audio'); fs.mkdirSync(dir, { recursive: true });
  const wav = path.join(dir, `${sha}.wav`);
  if (!fs.existsSync(wav)) {
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', clipAbs, '-vn', '-ac', '1', '-ar', '16000', wav], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error('ffmpeg 转 wav 失败: ' + String(r.stderr || '').slice(-300));
  }
  return wav;
}

function runPython(root, mode, jobs, outFile) {
  const py = findSttPython(root);
  if (!py) throw new Error('找不到带 faster_whisper 的 Python（设 XL_STT_PYTHON 或确认 temp/xl-batch/stt-venv）');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(jobs), 'utf8');
  const out = outFile.replace(/\.jobs\.json$/, '.out.json');
  try { fs.rmSync(out, { force: true }); } catch {}
  const r = spawnSync(py, [PY_HELPER, '--mode', mode, '--jobs', outFile, '--out', out], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: '', PYTHONUTF8: '1', HF_HUB_OFFLINE: '1', TRANSFORMERS_OFFLINE: '1' }, windowsHide: true, timeout: 30 * 60 * 1000, maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${mode} Python 失败（exit ${r.status}）: ${String(r.stderr || r.stdout || '').slice(-500)}`);
  return readJsonSafe(out, {});
}

// units: [{key, clipAbs, sha, kind}], kind = 'voiced' | 'narration'
// 返回 Map(key -> {stt, vad})，缺失的按需跑 Python 并落按哈希缓存。
export function ensureSpeech(root, units, { compute = true } = {}) {
  const res = new Map();
  const missing = { stt: [], vad: [] };
  for (const u of units) {
    const stt = readJsonSafe(sttCachePath(root, u.sha, 'stt'), null);
    const vad = readJsonSafe(sttCachePath(root, u.sha, 'vad'), null);
    res.set(u.key, { stt, vad });
    if (!stt) missing.stt.push(u);
    if (u.kind === 'narration' && !vad) missing.vad.push(u);
  }
  if (!compute) return res;
  for (const mode of ['stt', 'vad']) {
    const list = missing[mode];
    if (!list.length) continue;
    const jobs = []; const keyToSha = new Map();
    for (const u of list) {
      const sha = u.sha || sha256File(u.clipAbs); const wav = getWav(root, u.clipAbs, sha);
      const key = `${mode}:${sha}`; jobs.push({ key, wav }); keyToSha.set(key, sha);
    }
    const outFile = path.join(root, 'temp', 'xl-flow', 'cache', `${mode}-${process.pid}-${Date.now()}.jobs.json`);
    const got = runPython(root, mode, jobs, outFile);
    for (const [key, val] of Object.entries(got)) {
      const sha = keyToSha.get(key); if (!sha) continue;
      const p = sttCachePath(root, sha, mode); fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, JSON.stringify(val, null, 2) + '\n', 'utf8');
    }
    for (const u of list) {
      const entry = res.get(u.key);
      entry[mode] = readJsonSafe(sttCachePath(root, u.sha, mode), null);
    }
  }
  return res;
}

export function latestClipFor(wo, uid) {
  const clips = Array.isArray(wo.clips) ? wo.clips : [];
  const forUnit = clips.filter((c) => c.unit === uid && ['generated', 'pass'].includes(c.status));
  return forUnit.length ? forUnit[forUnit.length - 1] : null;
}

export function unitKinds(u) {
  const ds = Array.isArray(u.dialogues) ? u.dialogues : [];
  const kinds = [...new Set(ds.map((d) => d.kind || 'spoken'))];
  const isNarrationOnly = kinds.length === 1 && kinds[0] === 'narration';
  return { kinds, isNarrationOnly, label: kinds.join('+') || 'none' };
}

function clipSpecChecks(pr, wo, spec) {
  const dims = dimsForAspect(wo.params?.aspectRatio);
  const c = []; const add = (id, verdict, detail) => c.push({ id, verdict, detail });
  add('duration', pr.duration >= spec.clip.durationMinSec ? 'pass' : 'fail', `${pr.duration.toFixed(3)}s ≥ ${spec.clip.durationMinSec}`);
  add('size', pr.width === dims.w && pr.height === dims.h ? 'pass' : 'fail', `${pr.width}x${pr.height} 应 ${dims.w}x${dims.h}`);
  add('videoCodec', pr.codec === spec.clip.videoCodec ? 'pass' : 'fail', String(pr.codec));
  const aOk = pr.audioCodec === spec.clip.audioCodec && pr.audioChannels === spec.clip.audioChannels && Number(pr.audioSampleRate) === spec.clip.audioSampleRate;
  add('audio', aOk ? 'pass' : 'fail', `${pr.audioCodec}/${pr.audioChannels}ch/${pr.audioSampleRate}`);
  return c;
}

function speechChecks(stt, vad, u, spec) {
  const out = []; const add = (id, verdict, detail) => out.push({ id, verdict, detail });
  const ds = (u.dialogues || []);
  const voiced = ds.filter((d) => (d.kind || 'spoken') !== 'narration' && d.kind !== 'message');
  const v = spec.voice;
  if (!stt) { add('stt', 'fail', '缺 STT 结果'); return out; }
  const segs = stt.segments || [];
  const valid = segs.filter((s) => s.avg_logprob > v.avgLogprobMin && s.no_speech_prob < v.noSpeechProbMax);
  if (!voiced.length) {
    add('narrationSilent', valid.length <= v.narrationValidSegmentsMax ? 'pass' : 'fail', `STT 高置信段 ${valid.length} ≤ ${v.narrationValidSegmentsMax}（原始段 ${segs.length}，均低置信＝静音/拟音误识）`);
    if (vad) add('vadSilent', (vad.segments || []).length <= v.narrationVadSegmentsMax ? 'pass' : 'fail', `Silero VAD 过滤后 ${(vad.segments || []).length} 段 ≤ ${v.narrationVadSegmentsMax}`);
    else add('vadSilent', 'fail', '缺 VAD 结果');
    return out;
  }
  const expect = voiced.map((d) => d.text).join('');
  const words = valid.flatMap((s) => s.words || []);
  const lowConf = segs.filter((s) => !(s.avg_logprob > v.avgLogprobMin && s.no_speech_prob < v.noSpeechProbMax));
  add('sttPresent', words.length > 0 ? 'pass' : 'fail', `有效词 ${words.length}（全部段 ${segs.length}，低置信段 ${lowConf.length}）`);
  add('sttConfidence', segs.length > 0 && lowConf.length === 0 ? 'pass' : 'fail', `avg_logprob > ${v.avgLogprobMin} 且 no_speech_prob < ${v.noSpeechProbMax}`);
  const hit = textHit(expect, valid.map((s) => s.text).join(''));
  add('textCoverage', hit.coverage >= v.voicedCharCoverageMin && hit.precision >= v.voicedCharPrecisionMin ? 'pass' : 'fail', `LCS ${hit.lcs}/${hit.expectedChars} 覆盖=${hit.coverage} 精度=${hit.precision}（阈值 ${v.voicedCharCoverageMin}）${hit.coverage < 1 ? '；同音误识保留原文不改' : ''}`);
  return out;
}

function unitEvidence(u, pr, ebu, mv, stt, vad, spec) {
  const { isNarrationOnly, label } = unitKinds(u);
  const segs = stt?.segments || [];
  const valid = segs.filter((s) => s.avg_logprob > spec.voice.avgLogprobMin && s.no_speech_prob < spec.voice.noSpeechProbMax);
  return {
    kind: label, durationSec: pr.duration, width: pr.width, height: pr.height, fps: pr.fps, codec: pr.codec,
    audio: `${pr.audioCodec}/${pr.audioChannels}ch/${pr.audioSampleRate}`, meanVolumeDb: mv,
    ebu: ebu?.error ? null : { integratedLufs: ebu.I, truePeakDbfs: ebu.truePeak },
    stt: { totalSegments: segs.length, validSegments: valid.length, text: valid.map((s) => s.text).join(' / ').slice(0, 200), lowConfidence: segs.filter((s) => !valid.includes(s)).map((s) => `${s.text}(${s.avg_logprob}/${s.no_speech_prob})`).slice(0, 4) },
    vadSegments: isNarrationOnly ? (vad?.segments?.length ?? null) : undefined,
  };
}

function subtitleMechanicalChecks(root, wo) {
  const checks = []; const add = (id, verdict, detail) => checks.push({ id, verdict, detail });
  const units = wo.units || []; const all = [];
  let bracketBad = 0, rangeBad = 0, overlapBad = 0;
  // ASS 有 Elevated 上轨（混排单元里 spoken 抬到上方）与 Default 底轨（旁白/内心）。两轨垂直带分离可并行显示，只有同轨重叠才叠字。
  const laneOf = (t) => (t.placement === 'raised' || t.style === 'Elevated') ? 'top' : (t.style === 'Message' ? 'message' : 'bottom');
  for (const u of units) {
    const timings = (u.subtitleTimings || []).slice().sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
    const laneEnd = new Map();
    for (const t of timings) {
      all.push({ unit: u.id, ...t });
      const a = Number(t.start), b = Number(t.end);
      if (!(Number.isFinite(a) && Number.isFinite(b) && b > a && a >= (u.startSec ?? 0) - 1e-3 && b <= (u.endSec ?? 15) + 1e-3)) rangeBad++;
      const lane = laneOf(t);
      if (a < (laneEnd.get(lane) ?? -Infinity) - 1e-6) overlapBad++;
      laneEnd.set(lane, Math.max(laneEnd.get(lane) ?? -Infinity, b));
      const txt = String(t.text || '').trim();
      const speaker = String(t.speaker || '');
      if (t.kind === 'narration' || speaker === '旁白') { if (!/^【[\s\S]*】$/.test(txt)) bracketBad++; }
      else if (t.kind === 'inner' || /内心独白/.test(speaker)) { if (!/^（[\s\S]*）$/.test(txt)) bracketBad++; }
      else if (t.kind === 'message') { if (/^[【（]/.test(txt)) bracketBad++; }
      else if (/^[【（].*[】）]$/.test(txt)) bracketBad++; // spoken 不加括号
    }
  }
  all.sort((a, b) => a.start - b.start);
  { const laneEnds = new Map(); for (const t of all) { const lane = laneOf(t); if (t.start < (laneEnds.get(lane) ?? -Infinity) - 1e-6) overlapBad++; laneEnds.set(lane, Math.max(laneEnds.get(lane) ?? -Infinity, t.end)); } }
  add('subtitleRanges', rangeBad === 0 ? 'pass' : 'fail', `${all.length} 条 timing；越出 unit/0–15 或 end<=start ${rangeBad} 条`);
  add('subtitleOrder', overlapBad === 0 ? 'pass' : 'fail', `同轨重叠 ${overlapBad} 条（Elevated 上轨 × Default 底轨并行不算重叠）`);
  add('subtitleBrackets', bracketBad === 0 ? 'pass' : 'fail', `括号/kind 不合规 ${bracketBad} 条（inner（）、narration【】、spoken/message 不加）`);
  let missingText = 0; let msgPrefix = 0;
  for (const u of units) {
    const sub = String(u.subtitle || '');
    for (const d of u.dialogues || []) {
      const kind = d.kind || 'spoken'; const text = String(d.text || '');
      if (!text) continue;
      if (kind === 'narration') { if (!sub.includes(`【${text}】`)) missingText++; }
      else if (kind === 'inner') { if (!sub.includes(`（${text}）`)) missingText++; }
      else if (kind === 'message') {
        const shown = `${d.speaker}：${text}`;
        if (!sub.includes(shown)) missingText++;
        const tims = u.subtitleTimings || [];
        if (tims.length && !tims.some((t) => t && (t.kind === 'message' || /消息/.test(t.speaker || '')) && String(t.displayText || t.text || '').includes(shown))) msgPrefix++;
      } else if (!sub.includes(text)) missingText++;
    }
  }
  add('subtitleTextMatchesWorkorder', missingText === 0 ? 'pass' : 'fail', `字幕原文/发送者前缀缺失 ${missingText} 条`);
  add('subtitleMessagePrefix', msgPrefix === 0 ? 'pass' : 'fail', `手机消息条缺 displayText/sender ${msgPrefix} 条`);
  // 换行计划（subtitles 阶段生成；没有则该段无需换行或还没做，按 pass 不扣）
  const wrap = readJsonSafe(path.join(root, 'temp', 'xl-flow', wo.id, 'wrap-plan.json'), null);
  let wrapBad = 0, wrapped = 0;
  if (wrap) for (const [orig, disp] of Object.entries(wrap)) {
    wrapped++;
    const plain = String(disp).replace(/\\N/g, '');
    if (plain !== orig || /\n/.test(String(disp)) || String(disp).split('\\N').some((s) => !s.length)) wrapBad++;
  }
  add('wrapPlanIntegrity', wrapBad === 0 ? 'pass' : 'fail', `显示层换行 ${wrapped} 条；原文一致的 \`\\N\` 计划（宽度由 wrap_plan.py 760px 实测）${wrapBad ? ' 异常 ' + wrapBad : ''}`);
  return { verdict: checks.some((c) => c.verdict === 'fail') ? 'fail' : 'pass', checks, wrapped };
}

// 评估一个工作单，返回 qc 对象（不写盘由调用方决定）。
export function evaluateWorkorderQc({ root, wo, spec = loadSpec(root), compute = true, useCache = true }) {
  const rubricVersion = process.env.XL_QC_RUBRIC || spec.rubricVersion;
  const cachePath = path.join(root, 'temp', 'xl-flow', 'qc-cache.json');
  const cache = readJsonSafe(cachePath, { version: 1, entries: {} });
  cache.entries = cache.entries || {};
  const units = (wo.units || []).map((u) => {
    const clip = latestClipFor(wo, u.id);
    let clipAbs = null, sha = null;
    if (clip?.path) { clipAbs = path.isAbsolute(clip.path) ? clip.path : path.join(root, clip.path); if (fs.existsSync(clipAbs)) sha = sha256File(clipAbs); }
    const uk = unitKinds(u);
    const expectHash = crypto.createHash('sha1').update(JSON.stringify({ kinds: uk.kinds, ds: (u.dialogues || []).map((d) => [d.kind || 'spoken', d.text]), start: u.startSec, end: u.endSec })).digest('hex').slice(0, 16);
    return { u, clip, clipAbs, sha, uk, expectHash };
  });
  const result = { ok: true, workorder: wo.id, generatedAt: new Date().toISOString(), rubricVersion, specVersion: spec.version, verdict: 'pass', counts: { pass: 0, warn: 0, fail: 0 }, units: [], final: null, warnings: [], issues: [], cache: { hits: 0, computed: 0 },
    facts: { costUsd: wo.costUsd ?? 0, budgetUsd: wo.budgetUsd ?? null, hardCapUsd: wo.hardCapUsd ?? null, attempts: (wo.attempts || []).length, passClips: (wo.clips || []).filter((c) => c.status === 'pass').length, rejectedClips: (wo.clips || []).filter((c) => c.status === 'rejected').length } };
  const needSpeech = [];
  for (const x of units) {
    if (!x.sha) continue;
    const cached = useCache ? cache.entries[x.sha] : null;
    if (cached && cached.rubricVersion === rubricVersion && cached.expectationHash === x.expectHash) continue;
    needSpeech.push({ key: x.u.id, clipAbs: x.clipAbs, sha: x.sha, kind: x.uk.isNarrationOnly ? 'narration' : 'voiced' });
  }
  let speech = new Map();
  try { speech = ensureSpeech(root, needSpeech, { compute }); } catch (e) { result.issues.push(String(e.message || e)); result.computeError = String(e.message || e); }
  for (const x of units) {
    const { u, clip, clipAbs, sha } = x;
    const checks = [];
    const add = (id, verdict, detail) => checks.push({ id, verdict, detail });
    if (!clip || !clipAbs || !fs.existsSync(clipAbs)) {
      add('file', 'fail', '缺 generated/pass clip 文件');
      result.units.push({ unit: u.id, clip: clip?.path || null, sha256: sha || null, kind: x.uk.label, verdict: 'fail', checks, evidence: null }); continue;
    }
    const cached = useCache ? cache.entries[sha] : null;
    if (cached && cached.rubricVersion === rubricVersion && cached.expectationHash === x.expectHash) {
      result.cache.hits++;
      result.units.push({ ...cached, unit: u.id, clip: clip.path, sha256: sha, cached: true });
      continue;
    }
    let pr, ebu, mv; const measuredErrors = [];
    try { pr = ffprobe(clipAbs); } catch (e) { measuredErrors.push('ffprobe ' + e.message); }
    ebu = measureEbu(clipAbs); mv = meanVolumeDb(clipAbs);
    if (pr) checks.push(...clipSpecChecks(pr, wo, spec));
    if (ebu.error) add('truePeak', 'fail', ebu.error);
    else {
      add('truePeak', ebu.truePeak <= spec.clip.truePeakMaxDbfs ? 'pass' : 'fail', `${ebu.truePeak} dBFS ≤ ${spec.clip.truePeakMaxDbfs}`);
      const warnRange = spec.clip.integratedLufsWarn;
      add('loudness', ebu.I >= warnRange[0] && ebu.I <= warnRange[1] ? 'pass' : 'warn', `I ${ebu.I} LUFS（${warnRange[0]}~${warnRange[1]} 外只 warn，不压响度）`);
    }
    if (measuredErrors.length) add('measure', 'fail', measuredErrors.join('；'));
    const sp = speech.get(u.id) || { stt: readJsonSafe(sttCachePath(root, sha, 'stt'), null), vad: readJsonSafe(sttCachePath(root, sha, 'vad'), null) };
    checks.push(...speechChecks(sp.stt, sp.vad, u, spec));
    const verdict = checks.some((c) => c.verdict === 'fail') ? 'fail' : checks.some((c) => c.verdict === 'warn') ? 'warn' : 'pass';
    const entry = {
      hash: sha, kind: x.uk.label, rubricVersion, expectationHash: x.expectHash, verdict, checks,
      evidence: pr ? unitEvidence(u, pr, ebu, mv, sp.stt, sp.vad, spec) : null, at: new Date().toISOString(),
    };
    cache.entries[sha] = entry;
    result.cache.computed++;
    result.units.push({ unit: u.id, clip: clip.path, sha256: sha, cached: false, ...entry });
  }
  // 成片 QC（还没 stitch 时 final=null，不扣 fail）
  const finalRel = wo.deliverables?.finalPath || `assets/renders/ch${wo.chapter}/ch${wo.chapter}_seg${pad2(wo.segment)}_15s.mp4`;
  const finalAbs = path.join(root, finalRel);
  if (fs.existsSync(finalAbs)) {
    const fc = []; const addF = (id, verdict, detail) => fc.push({ id, verdict, detail });
    let pr, ebu;
    try { pr = ffprobe(finalAbs); } catch (e) { addF('ffprobe', 'fail', String(e.message)); }
    ebu = measureEbu(finalAbs);
    const fs = spec.final; const dims = dimsForAspect(wo.params?.aspectRatio);
    if (pr) {
      addF('duration', Math.abs(pr.duration - fs.durationSec) <= fs.durationToleranceSec ? 'pass' : 'fail', `${pr.duration.toFixed(3)}s`);
      addF('size', pr.width === dims.w && pr.height === dims.h ? 'pass' : 'fail', `${pr.width}x${pr.height}`);
      addF('fps', pr.fps === fs.fps ? 'pass' : 'fail', pr.fps);
      addF('videoCodec', pr.codec === fs.videoCodec ? 'pass' : 'fail', String(pr.codec));
      addF('audio', pr.audioCodec === fs.audioCodec && pr.audioChannels === fs.audioChannels && Number(pr.audioSampleRate) === fs.audioSampleRate ? 'pass' : 'fail', `${pr.audioCodec}/${pr.audioChannels}ch/${pr.audioSampleRate}`);
    }
    if (ebu.error) addF('ebu', 'fail', ebu.error);
    else {
      addF('truePeak', ebu.truePeak <= fs.truePeakMaxDbfs ? 'pass' : 'fail', `${ebu.truePeak} dBFS`);
      addF('integratedLoudness', ebu.I >= fs.integratedLufsWarn[0] && ebu.I <= fs.integratedLufsWarn[1] ? 'pass' : 'warn', `${ebu.I} LUFS`);
    }
    // 相邻 clip 响度差 warn（存在 ≥2 个 EBU 值才比较）
    const us = result.units.filter((u) => u.evidence?.ebu).map((u) => u.evidence.ebu.integratedLufs);
    for (let i = 1; i < us.length; i++) {
      const d = Math.abs(us[i] - us[i - 1]);
      if (d > fs.adjacentLoudnessWarnLu) addF(`adjacentLoudness-u${i}-u${i + 1}`, 'warn', `差 ${d.toFixed(1)} LU > ${fs.adjacentLoudnessWarnLu}`);
    }
  result.final = { path: finalRel, verdict: fc.some((c) => c.verdict === 'fail') ? 'fail' : fc.some((c) => c.verdict === 'warn') ? 'warn' : 'pass', checks: fc, evidence: { ...(pr || {}), ebu: ebu.error ? null : { integratedLufs: ebu.I, truePeakDbfs: ebu.truePeak } } };
  }
  result.subtitle = { unit: 'subtitle', ...subtitleMechanicalChecks(root, wo) };
  for (const r of [...result.units, ...(result.final ? [result.final] : []), result.subtitle]) {
    if (r.verdict === 'fail') result.counts.fail++; else if (r.verdict === 'warn') result.counts.warn++; else result.counts.pass++;
    for (const c of r.checks || []) if (c.verdict === 'fail') result.issues.push(`${r.unit || 'final'} ${c.id}: ${c.detail}`);
    if (r.verdict === 'warn') result.warnings.push(`${r.unit || 'final'} warn`);
  }
  result.verdict = result.counts.fail ? 'fail' : result.counts.warn ? 'warn' : 'pass';
  result.ok = result.counts.fail === 0 && !result.computeError;
  result._cache = cache; // 调用方决定是否写回（dry-run 不写）
  return result;
}

export function stripInternal(qc) { const r = { ...qc }; delete r._cache; return r; }

export function writeQcArtifacts(root, id, qc) {
  const qcDir = flowDir(root, id); fs.mkdirSync(qcDir, { recursive: true });
  fs.writeFileSync(qcJsonPath(root, id), JSON.stringify(stripInternal(qc), null, 2) + '\n', 'utf8');
  if (qc._cache) {
    const cachePath = path.join(root, 'temp', 'xl-flow', 'qc-cache.json');
    // merge 最新 cache（可能被并行进程写）并限制条目，保留最近 800 条
    const latest = readJsonSafe(cachePath, { version: 1, entries: {} });
    latest.entries = { ...(latest.entries || {}), ...(qc._cache.entries || {}) };
    const keys = Object.keys(latest.entries);
    if (keys.length > 800) { keys.sort((a, b) => String(latest.entries[a].at).localeCompare(String(latest.entries[b].at))); for (const k of keys.slice(0, keys.length - 800)) delete latest.entries[k]; }
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify(latest, null, 2) + '\n', 'utf8');
  }
}

export function qcSummary(qc) {
  if (!qc) return null;
  return { verdict: qc.verdict, counts: qc.counts, cache: qc.cache, units: (qc.units || []).map((u) => ({ unit: u.unit, verdict: u.verdict, fail: (u.checks || []).filter((c) => c.verdict === 'fail').map((c) => c.id + ': ' + c.detail), warn: (u.checks || []).filter((c) => c.verdict === 'warn').length })), final: qc.final ? { verdict: qc.final.verdict, fail: qc.final.checks.filter((c) => c.verdict === 'fail').map((c) => c.id + ': ' + c.detail) } : null, subtitle: qc.subtitle ? { verdict: qc.subtitle.verdict, fail: qc.subtitle.checks.filter((c) => c.verdict === 'fail').map((c) => c.id + ': ' + c.detail) } : null, facts: qc.facts || null };
}
