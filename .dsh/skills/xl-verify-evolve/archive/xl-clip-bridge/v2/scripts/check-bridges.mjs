#!/usr/bin/env node
// xl-clip-bridge 静态校验：接缝计划 / 最终验收（不调模型、不花钱）
// 用法: node .dsh/skills/xl-clip-bridge/scripts/check-bridges.mjs data/workorders/<id>.json [--final]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
const final = args.includes('--final');
const woArg = args.find((a) => !a.startsWith('--')) || '';
if (!woArg) {
  console.error('用法: node check-bridges.mjs data/workorders/<id>.json [--final]');
  process.exit(2);
}
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
const errors = [];
const oks = [];
const ok = (s) => oks.push(s);
const fail = (s) => errors.push(s);
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
if (!fs.existsSync(woPath)) { console.error('缺工作单: ' + woPath); process.exit(2); }
let wo;
try { wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, '')); } catch (e) {
  console.error('工作单不是合法 JSON: ' + e.message); process.exit(2);
}
const units = Array.isArray(wo.units) ? wo.units : [];
const bridges = Array.isArray(wo.bridges) ? wo.bridges : [];
console.log('== check-bridges: ' + (wo.id || '(无 id)') + (final ? ' [final]' : ' [plan]') + ' ==');
if (!bridges.length) {
  console.log('  未设计接缝（无 bridges[]），跳过 xl-clip-bridge。');
  console.log('\n结论：跳过');
  process.exit(0);
}

const METHODS = new Set(['continuous-handoff', 'cut-on-action', 'shot-reverse-shot', 'match-cut', 'time-jump-cut']);
const HANDOFFS = new Set(['none', 'tail_to_firstframe']);
const AUDIO = new Set(['continuous-bed', 'cut']);
const STATUSES = new Set(['planned', 'pass', 'reject']);
const need = Math.max(0, units.length - 1);
if (units.length < 2) fail('unit 少于 2 条，谈不上接缝');
if (bridges.length !== need) fail(`bridges 数量 ${bridges.length} ≠ 相邻接缝数 ${need}（${units.length} units）`);
const ids = new Set();
let allPass = bridges.length > 0;
for (let i = 0; i < need; i++) {
  const b = bridges[i];
  const tag = `bridges[${i}]`;
  if (!b || typeof b !== 'object') { fail(`${tag} 不是对象`); allPass = false; continue; }
  for (const k of ['id', 'from', 'to', 'method', 'handoff', 'audioHandoff', 'fromEndState', 'toStartState', 'reason']) {
    if (!nonEmpty(b[k])) fail(`${tag} 缺必填 ${k}`);
  }
  if (nonEmpty(b.id)) {
    if (ids.has(b.id)) fail(`${tag}.id 重复: ${b.id}`);
    ids.add(b.id);
  }
  if (b.from !== units[i]?.id) fail(`${tag}.from=${b.from}，应为 ${units[i]?.id}`);
  if (b.to !== units[i + 1]?.id) fail(`${tag}.to=${b.to}，应为 ${units[i + 1]?.id}`);
  if (!METHODS.has(b.method)) fail(`${tag}.method 不在允许值: ${b.method}`);
  if (!HANDOFFS.has(b.handoff)) fail(`${tag}.handoff 不在允许值: ${b.handoff}`);
  if (!AUDIO.has(b.audioHandoff)) fail(`${tag}.audioHandoff 不在允许值: ${b.audioHandoff}`);
  if (b.method === 'continuous-handoff' && b.handoff !== 'tail_to_firstframe') fail(`${tag}: continuous-handoff 必须 handoff=tail_to_firstframe`);
  if (b.method !== 'continuous-handoff' && b.handoff !== 'none') fail(`${tag}: ${b.method} 必须 handoff=none`);
  if (!STATUSES.has(b.status)) fail(`${tag}.status 不在 planned/pass/reject: ${b.status}`);
  if (b.status === 'pass' || b.status === 'reject') {
    if (!nonEmpty(b.evidence)) fail(`${tag}.status=${b.status} 但缺 evidence`);
  }
  if (b.status !== 'pass') allPass = false;
  if (nonEmpty(b.fromEndState) && /同上|同前/.test(b.fromEndState)) fail(`${tag}.fromEndState 写了「同上」`);
  if (nonEmpty(b.toStartState) && /同上|同前/.test(b.toStartState)) fail(`${tag}.toStartState 写了「同上」`);
  if (!errors.some((e) => e.startsWith(tag))) ok(`${tag} ${b.from}→${b.to} · ${b.method} · ${b.handoff} · ${b.status}`);
}

if (final) {
  if (!allPass) fail('--final: 还有接缝不是 pass');
  const checks = Array.isArray(wo.checks) ? wo.checks : [];
  if (!checks.some((c) => c.gate === 'xl-clip-bridge' && c.status === 'pass')) {
    fail('--final: checks[] 缺 xl-clip-bridge 的 pass');
  }
}
for (const s of oks) console.log('  ✔ ' + s);
for (const s of errors) console.log('  ✘ ' + s);
console.log(errors.length ? `\n结论：未通过（${errors.length} 项）` : `\n结论：通过（${final ? '最终接缝验收' : '静态计划'}）`);
process.exit(errors.length ? 1 : 0);
