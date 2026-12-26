#!/usr/bin/env node
/**
 * 生成前闸门检查（write-book-video-prod 第 6 步）
 *
 * 用法:
 *   node tools/check-assets.js ch5          # 全量检查 G0 + G1
 *   node tools/check-assets.js ch5 --gate g0
 *
 * 检查项:
 *   G0 素材层：角色锁定图、场景定场图、LUT 是否就位（manifest 登记 + 文件真实存在）
 *   G1 单元层：plan 时长合计 15s/段、关键帧齐、提示词里不含时间码/台词/字幕/音效、无待改写单元
 *
 * 退出码: 0 通过 / 1 未通过 / 2 参数或文件缺失
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const raw = (process.argv[2] || '').trim();
const gateArg = (() => {
  const i = process.argv.indexOf('--gate');
  return i > 0 ? (process.argv[i + 1] || '').toLowerCase() : '';
})();

if (!raw) {
  console.error('用法: node tools/check-assets.js <chN> [--gate g0|g1]    例: node tools/check-assets.js ch5');
  process.exit(2);
}

const chapterId = 'ch' + raw.replace(/^ch_?/i, '').replace(/\.md$/, '');
const shotPath = path.join(ROOT, 'data', 'shots', chapterId + '.shotlist.json');
const manifestPath = path.join(ROOT, 'assets', 'manifest.json');
for (const [label, p] of [['镜头表', shotPath], ['素材总账', manifestPath]]) {
  if (!fs.existsSync(p)) {
    console.error('缺少' + label + ': ' + p + '\n先跑 node tools/build-shotlist.js ' + chapterId);
    process.exit(2);
  }
}

const shot = JSON.parse(fs.readFileSync(shotPath, 'utf8'));
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const units = shot.units || [];

const exists = (rel) => rel && fs.existsSync(path.join(ROOT, rel.replace(/\//g, path.sep)));

function resolveScene(sc) {
  const keys = Object.keys(manifest.scenes || {});
  const cands = [sc, ...String(sc).split(/[·・→\s]+/).filter(Boolean)];
  for (const k of keys) {
    if (cands.some((c) => c.includes(k) || k.includes(c))) return k;
  }
  return null;
}
const show = (arr, n = 5) => arr.slice(0, n).map((x) => '      · ' + x).join('\n') + (arr.length > n ? '\n      …共 ' + arr.length + ' 条' : '');

const g0 = [];
const g1 = [];

// ---------- G0 素材层 ----------
const charRefs = [...new Set(units.flatMap((u) => u.image_refs || []))];
for (const id of charRefs) {
  const c = manifest.characters && manifest.characters[id];
  if (!c) {
    g0.push('图片' + id + ' 未在 manifest.characters 登记');
    continue;
  }
  const locks = (c.locks || []).filter((l) => exists(l.file));
  if (!locks.length) g0.push('图片' + id + ' ' + c.name + '：没有可用的锁定图（' + (c.dir || '无目录') + '）');
}

const scenes = [...new Set(units.map((u) => u.scene).filter(Boolean))];
const seenSceneKeys = new Set();
for (const sc of scenes) {
  const key = resolveScene(sc);
  if (!key) {
    g0.push('场景「' + sc + '」未在 manifest.scenes 登记');
    continue;
  }
  if (seenSceneKeys.has(manifest.scenes[key].dir || key)) continue;
  seenSceneKeys.add(manifest.scenes[key].dir || key);
  const establish = (manifest.scenes[key].establish || []).filter((f) => exists(f));
  if (!establish.length) g0.push('场景「' + key + '」没有定场图（' + (manifest.scenes[key].dir || '') + '）');
}

if (!exists(manifest.lut)) g0.push('缺全片 LUT 基准图：' + manifest.lut);

// ---------- G1 单元层 ----------
const bySeg = new Map();
for (const u of units) {
  bySeg.set(u.seg, (bySeg.get(u.seg) || 0) + u.duration);
}
for (const [seg, total] of [...bySeg.entries()].sort((a, b) => a[0] - b[0])) {
  if (total !== 15) g1.push('片段 ' + String(seg).padStart(2, '0') + ' 单元时长合计 ' + total + ' 秒，应为 15');
}

const badPrompt = [];
const missingFrame = [];
const missingLast = [];
const rewrite = [];
for (const u of units) {
  const p = u.prompt || '';
  const problems = [];
  if (/[0-9]{1,2}-[0-9]{1,2}秒/.test(p)) problems.push('含时间码');
  if (/[""]/.test(p)) problems.push('含引号台词');
  if (/字幕|音效/.test(p)) problems.push('含字幕/音效');
  if (!p.trim()) problems.push('提示词为空');
  if (problems.length) badPrompt.push(u.unit_id + '：' + problems.join('、'));
  if (u.needs_rewrite) rewrite.push(u.unit_id + '（' + u.duration + '秒）');
  if (!exists(u.first_frame)) missingFrame.push(u.unit_id + ' → ' + u.first_frame);
  if (u.duration >= 6 && !exists(u.last_frame)) missingLast.push(u.unit_id + ' → ' + u.last_frame);
}
if (badPrompt.length) g1.push('提示词不合格 ' + badPrompt.length + ' 条：\n' + show(badPrompt));
if (rewrite.length) g1.push('待改写为连续运镜 ' + rewrite.length + ' 条：\n' + show(rewrite, 8));
if (missingFrame.length) g1.push('缺首帧 ' + missingFrame.length + ' 条：\n' + show(missingFrame));
if (missingLast.length) g1.push('缺尾帧 ' + missingLast.length + ' 条（≥6s 建议有尾帧）：\n' + show(missingLast));

// ---------- 汇总 ----------
const wantG0 = !gateArg || gateArg === 'g0' || gateArg === 'g1';
const wantG1 = !gateArg || gateArg === 'g1';
const fail = (wantG0 && g0.length) || (wantG1 && g1.length);

console.log('== ' + chapterId + ' 生成前闸门 ==');
console.log('章节：' + (shot.title || chapterId) + '｜单元 ' + units.length + ' 条｜合计 ' + (shot.total_seconds || 0) + ' 秒');
console.log('');

if (wantG0) {
  console.log((g0.length ? '✘' : '✔') + ' G0 素材层（角色锁定图 / 场景定场图 / LUT）');
  g0.forEach((m) => console.log('    · ' + m));
  if (!g0.length) console.log('    全部就位');
}
if (wantG1) {
  console.log((g1.length ? '✘' : '✔') + ' G1 单元层（时长 / 提示词 / 关键帧 / 改写）');
  g1.forEach((m) => console.log('    · ' + m));
  if (!g1.length) console.log('    全部就位，可进 G2 单章样片');
}
console.log('');
if (fail) {
  console.log('结论：未就绪——不要开始付费生成。');
  console.log('下一步提示：');
  if (wantG0 && g0.length) console.log('  1) 先补素材：按 assets/README.md 出角色锁定图 / 场景定场图，登记到 assets/manifest.json');
  if (wantG1 && rewrite.length) console.log('  2) 审 data/shots/' + chapterId + '.plan.json：待改写单元→改写提示词或拆成两条 3s 单元，然后重跑 build-shotlist');
  if (wantG1 && missingFrame.length) console.log('  3) 出关键帧：每条单元一张首帧（≥6s 补尾帧），存 ' + 'assets/keyframes/' + chapterId + '/');
  process.exit(1);
}
console.log('结论：通过，可以开始 G1 pilot（先 3 条、先 720p）。');
