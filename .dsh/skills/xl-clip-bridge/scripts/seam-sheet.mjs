#!/usr/bin/env node
// xl-clip-bridge 抽接缝图：用 ffmpeg 给每对相邻 unit 的 clip 做尾/头 6 格 + 末/首静帧，不调模型、不花钱
// 用法: node .dsh/skills/xl-clip-bridge/scripts/seam-sheet.mjs data/workorders/<id>.json [--out <dir>]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
let woArg = '';
let outArg = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { outArg = args[++i] || ''; continue; }
  if (!args[i].startsWith('--') && !woArg) woArg = args[i];
}
if (!woArg) {
  console.error('用法: node seam-sheet.mjs data/workorders/<id>.json [--out <dir>]');
  process.exit(2);
}
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
if (!fs.existsSync(woPath)) { console.error('缺工作单: ' + woPath); process.exit(2); }
let wo;
try { wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, '')); } catch (e) {
  console.error('工作单不是合法 JSON: ' + e.message); process.exit(2);
}
const units = Array.isArray(wo.units) ? wo.units : [];
if (units.length < 2) { console.log('unit 少于 2 条，没有接缝可抽。'); process.exit(0); }
const abs = (p) => path.isAbsolute(p) ? p : path.join(ROOT, p);
const seg = `ch${wo.chapter}_seg${String(wo.segment).padStart(2, '0')}`;
const outDir = outArg ? abs(outArg) : path.join(ROOT, 'data', 'xl', `ch${wo.chapter}`, `seg${String(wo.segment).padStart(2, '0')}`, 'bridges');
fs.mkdirSync(outDir, { recursive: true });
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const errors = [];

function runFfmpeg(args2, outFile, tag) {
  const r = spawnSync(ffmpeg, args2, { encoding: 'utf8', windowsHide: true });
  if (r.error) { errors.push(`${tag}: 启动 ffmpeg 失败: ${r.error.message}`); return false; }
  if (r.status !== 0 || !fs.existsSync(outFile)) {
    errors.push(`${tag}: ffmpeg 失败 (${r.status}): ${String(r.stderr || '').trim().split('\n').slice(-2).join(' | ').slice(0, 300)}`);
    return false;
  }
  return true;
}

for (let i = 0; i < units.length - 1; i++) {
  const from = units[i], to = units[i + 1];
  const fromClip = from.clipPath ? abs(from.clipPath) : '';
  const toClip = to.clipPath ? abs(to.clipPath) : '';
  if (!fromClip || !fs.existsSync(fromClip)) { errors.push(`${from.id}.clipPath 不存在: ${from.clipPath || '(未填)'}`); continue; }
  if (!toClip || !fs.existsSync(toClip)) { errors.push(`${to.id}.clipPath 不存在: ${to.clipPath || '(未填)'}`); continue; }
  const base = `b${i + 1}_${from.id}_${to.id}`;
  const files = {
    tailSheet: path.join(outDir, `${base}_tail_sheet.jpg`),
    headSheet: path.join(outDir, `${base}_head_sheet.jpg`),
    tailLast: path.join(outDir, `${base}_tail_last.png`),
    headFirst: path.join(outDir, `${base}_head_first.png`),
  };
  const vf = 'fps=24,scale=320:-2,tile=3x2';
  const ok1 = runFfmpeg(['-y', '-v', 'error', '-sseof', '-0.30', '-i', fromClip, '-vf', vf, '-frames:v', '1', files.tailSheet], files.tailSheet, base + ' tail_sheet');
  const ok2 = runFfmpeg(['-y', '-v', 'error', '-t', '0.30', '-i', toClip, '-vf', vf, '-frames:v', '1', files.headSheet], files.headSheet, base + ' head_sheet');
  const ok3 = runFfmpeg(['-y', '-v', 'error', '-sseof', '-0.08', '-i', fromClip, '-frames:v', '1', files.tailLast], files.tailLast, base + ' tail_last');
  const ok4 = runFfmpeg(['-y', '-v', 'error', '-i', toClip, '-frames:v', '1', files.headFirst], files.headFirst, base + ' head_first');
  if (ok1 && ok2 && ok3 && ok4) {
    console.log(`  ✔ b${i + 1} ${from.id}→${to.id}`);
    console.log(`    tail_sheet: ${rel(files.tailSheet)}`);
    console.log(`    head_sheet: ${rel(files.headSheet)}`);
    console.log(`    tail_last : ${rel(files.tailLast)}`);
    console.log(`    head_first: ${rel(files.headFirst)}`);
  }
}
for (const e of errors) console.log('  ✘ ' + e);
console.log(errors.length ? `\n结论：抽帧未通过（${errors.length} 个错误）` : `\n结论：完成 ${units.length - 1} 道接缝抽帧 → ${rel(outDir)}`);
process.exit(errors.length ? 1 : 0);
