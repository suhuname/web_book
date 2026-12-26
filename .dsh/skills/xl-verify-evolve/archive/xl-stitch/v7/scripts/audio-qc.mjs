#!/usr/bin/env node
// xl-stitch 音轨 QC：clip 带音轨（subtitle-only 默认也带）或 audioPolicy 非 subtitle-only 时量响度 / 真峰值，不改音频。
// 用法: node .dsh/skills/xl-stitch/scripts/audio-qc.mjs data/workorders/<id>.json
// 判：真峰值 > -1 dBFS → fail；成片 integrated 不在 -18 ~ -14 LUFS → warn；相邻 clip 响度差 > 3 LU → warn。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const woArg = process.argv[2] || 'data/workorders/ch7_seg02.json';
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
const abs = (p) => path.isAbsolute(p) ? p : path.join(ROOT, p);

if (!fs.existsSync(woPath)) { console.error('缺工作单: ' + woArg); process.exit(2); }
const wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, ''));
const policy = wo.params?.audioPolicy;
console.log(`== audio-qc: ${wo.id || woArg} ==`);
if (!policy) {
  console.log('  缺 audioPolicy：跳过音轨 QC。');
  process.exit(0);
}

const fails = [];
const warns = [];
const rows = [];
const units = wo.units || [];

function hasAudio(file) {
  try {
    const out = execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', abs(file)], { encoding: 'utf8', windowsHide: true });
    return out.split(/\r?\n/).map((s) => s.trim()).includes('audio');
  } catch (e) { return false; }
}

// 2026-12-25 纠偏：subtitle-only 是「不额外做声音设计」，不是静音——原带 clip 有音轨就要量。
const anyClipAudio = (wo.clips || []).some((c) => c.status === 'pass' && c.path && hasAudio(c.path));
if (policy === 'subtitle-only' && !anyClipAudio) {
  console.log('  subtitle-only 且所有 clip 无音轨：跳过音轨 QC（原带无声，无音轨可保）。');
  process.exit(0);
}
function measure(file) {
  if (!fs.existsSync(abs(file))) return { error: '文件不存在' };
  if (!hasAudio(file)) return { error: '没有音轨' };
  const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', abs(file), '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
  const log = (r.stderr || '') + (r.stdout || '');
  const pos = log.lastIndexOf('Summary:');
  const tail = pos >= 0 ? log.slice(pos) : log;
  const im = tail.match(/Integrated loudness:\s*\r?\n\s*I:\s*(-?[\d.]+)\s*LUFS/);
  const pm = tail.match(/True peak:\s*\r?\n\s*Peak:\s*(-?[\d.]+)\s*dBFS/);
  if (!im || !pm) return { error: 'ebur128 无 Summary（' + String(r.error || r.status || '').slice(0, 80) + '）' };
  return { I: Number(im[1]), peak: Number(pm[1]) };
}

const clipLoudness = [];
for (let i = 0; i < units.length; i++) {
  const tag = `u${i + 1}`;
  const clip = (wo.clips || []).filter((c) => c.unit === tag && c.status === 'pass').slice(-1)[0];
  if (!clip) { fails.push(`${tag} 没有 pass 的 clip 记录`); continue; }
  const m = measure(clip.path);
  if (m.error) { fails.push(`${tag} clip ${m.error}: ${clip.path}`); continue; }
  rows.push({ name: `${tag} clip`, I: m.I, peak: m.peak });
  clipLoudness.push(m.I);
  if (m.peak > -1.0) fails.push(`${tag} clip 真峰值 ${m.peak} dBFS > -1（削波风险）`);
}
const seg = `ch${wo.chapter}_seg${String(wo.segment).padStart(2, '0')}`;
const finalPath = wo.deliverables?.finalPath || `assets/renders/ch${wo.chapter}/${seg}_15s.mp4`;
const fm = measure(finalPath);
if (fm.error) fails.push(`成片 ${fm.error}: ${finalPath}`);
else {
  rows.push({ name: 'final 15s', I: fm.I, peak: fm.peak });
  if (fm.peak > -1.0) fails.push(`成片真峰值 ${fm.peak} dBFS > -1（削波风险）`);
  if (fm.I < -18 || fm.I > -14) warns.push(`成片 integrated ${fm.I} LUFS 不在建议 -18 ~ -14（偏${fm.I < -18 ? '小' : '大'}）`);
}

for (let i = 1; i < clipLoudness.length; i++) {
  const d = Math.abs(clipLoudness[i] - clipLoudness[i - 1]);
  if (d > 3) warns.push(`u${i} → u${i + 1} 响度差 ${d.toFixed(1)} LU > 3`);
}

console.log('  文件                 I(LUFS)   真峰值(dBFS)');
for (const r of rows) console.log('  ' + r.name.padEnd(18) + String(r.I).padStart(8) + String(r.peak).padStart(12));
for (const w of warns) console.log('  ⚠ ' + w);
for (const f of fails) console.log('  ✘ ' + f);
console.log(`\n${fails.length ? `结论：未通过（${fails.length} 项）` : '结论：通过'}（警告 ${warns.length} 项）`);
console.log('  把结果写进 workorder.checks[]（gate="xl-stitch-audio"）：pass → 无 fail 且无 warn；warn → status="warn"；fail → 不写 stitched。');
process.exit(fails.length ? 1 : 0);
