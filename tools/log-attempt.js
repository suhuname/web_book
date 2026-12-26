#!/usr/bin/env node
/**
 * 生成台账（write-book-video-prod 第 7 步）
 *
 * 用法:
 *   node tools/log-attempt.js ch5 s01-u1 --model kling4 --dur 6 --res 720p --status fail --reason "多手指"
 *   node tools/log-attempt.js ch5 s01-u1 --model kling4 --dur 6 --res 720p --status pass --file out/s01-u1_v2.mp4
 *
 * 作用:
 *   1. 往 data/shots/ch<N>.ledger.csv 追加一行
 *   2. 同步 shotlist 里该单元的 retries / status
 *   3. retries ≥ 2 时警告：按铁律必须回关键帧层，不许继续刷
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const [rawCh, unitId] = process.argv.slice(2, 4);
if (!rawCh || !/^s\d{2}-u\d+$/.test(unitId || '')) {
  console.error('用法: node tools/log-attempt.js <chN> <sNN-uN> --model <名> --dur <秒> --res <720p> --status pass|fail [--reason 原因] [--file 路径] [--seed 数字]');
  process.exit(2);
}

const arg = (name) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? String(process.argv[i + 1] || '').trim() : '';
};

const chapterId = 'ch' + rawCh.replace(/^ch_?/i, '');
const shotPath = path.join(ROOT, 'data', 'shots', chapterId + '.shotlist.json');
if (!fs.existsSync(shotPath)) {
  console.error('缺少镜头表: ' + shotPath + '\n先跑 node tools/build-shotlist.js ' + chapterId);
  process.exit(2);
}

const status = arg('status');
if (!['pass', 'fail'].includes(status)) {
  console.error('--status 只能是 pass 或 fail');
  process.exit(2);
}

const shotlist = JSON.parse(fs.readFileSync(shotPath, 'utf8'));
const unit = (shotlist.units || []).find((u) => u.unit_id === unitId);
if (!unit) {
  console.error('镜头表里没有单元 ' + unitId);
  process.exit(2);
}

const attempt = {
  ts: new Date().toISOString().slice(0, 19).replace('T', ' '),
  unit_id: unitId,
  seg: unit.seg,
  duration: arg('dur') || unit.duration,
  model: arg('model'),
  resolution: arg('res'),
  seed: arg('seed'),
  status,
  reason: arg('reason'),
  file: arg('file'),
};

const ledgerPath = path.join(ROOT, 'data', 'shots', chapterId + '.ledger.csv');
const cols = ['ts', 'unit_id', 'seg', 'duration', 'model', 'resolution', 'seed', 'status', 'reason', 'file'];
const esc = (v) => (/[",\n]/.test(String(v || '')) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v || ''));
if (!fs.existsSync(ledgerPath)) {
  fs.writeFileSync(ledgerPath, '\ufeff' + cols.join(',') + '\n', 'utf8');
}
fs.appendFileSync(ledgerPath, cols.map((c) => esc(attempt[c])).join(',') + '\n', 'utf8');

if (status === 'fail') unit.retries = (unit.retries || 0) + 1;
else unit.status = 'passed';
if (attempt.reason) unit.notes = [unit.notes, attempt.reason].filter(Boolean).join(' / ');
fs.writeFileSync(shotPath, JSON.stringify(shotlist, null, 2) + '\n', 'utf8');

const all = fs.readFileSync(ledgerPath, 'utf8').split('\n').filter((l) => l.includes(',' + unitId + ','));
console.log('已记录：' + unitId + ' ' + status + '（' + attempt.model + ' ' + attempt.duration + 's ' + attempt.resolution + '）');
console.log('该单元累计尝试 ' + all.length + ' 次，失败 ' + (unit.retries || 0) + ' 次');
if ((unit.retries || 0) >= 2 && status === 'fail') {
  console.log('⚠ 已到 2 次上限：按铁律停手，回关键帧层改首帧/改动作/拆镜头，禁止继续刷。');
}
