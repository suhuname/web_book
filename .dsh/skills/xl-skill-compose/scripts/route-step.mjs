#!/usr/bin/env node
// xl-skill-compose：推进 route 队列（只改 route / next / 可选 blockedReason / stage / updatedAt）
// 用法:
//   node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done <本技能> [--next a,b] [--stop "原因"]
// 规则:
//   - route 为空 / 没有 route：不动文件，按技能默认 next 走（exit 0）
//   - route[0] 必须 == --done，否则 exit 2（顺序不对）
//   - 正常：弹掉队首；给了 --next 且它的第一个与剩余队首不同 → 认为偏离计划，队列改成 --next
//   - --stop：route=[]、next=[]、stage="blocked"、blockedReason=<原因>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
const woArg = args.find((a) => !a.startsWith('--'));
function flag(name) {
  const i = args.indexOf('--' + name);
  if (i < 0) return undefined;
  return args[i + 1];
}
const done = flag('done');
const nextArg = flag('next');
const stop = flag('stop');
const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

if (!woArg || !done) {
  console.error('用法: node route-step.mjs <workorder> --done <本技能> [--next a,b] [--stop "原因"]');
  process.exit(2);
}
const woPath = path.isAbsolute(woArg) ? woArg : path.join(ROOT, woArg);
if (!fs.existsSync(woPath)) { console.error('缺工作单: ' + woArg); process.exit(2); }
let wo;
try { wo = JSON.parse(fs.readFileSync(woPath, 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { console.error('工作单不是合法 JSON: ' + e.message); process.exit(2); }

if (!Array.isArray(wo.route) || wo.route.length === 0) {
  console.log('route 为空：不推进；按 SKILL 的默认 next 走。');
  process.exit(0);
}
if (wo.route[0] !== done) {
  console.error(`route 队首是 ${wo.route[0]}，不是 --done ${done}；先重跑 xl-skill-compose 校准。`);
  process.exit(2);
}

let rest = wo.route.slice(1);
if (stop !== undefined) {
  wo.stage = 'blocked';
  wo.blockedReason = stop;
  rest = [];
} else if (nextArg !== undefined) {
  const wanted = list(nextArg);
  if (!wanted.length) { console.error('--next 不能为空'); process.exit(1); }
  if (rest[0] !== wanted[0]) rest = wanted; // 偏离计划：从实际下一步重排，后续交 compose 再算
}

wo.route = rest;
wo.next = rest.length ? [rest[0]] : [];
wo.updatedAt = new Date().toISOString();
fs.writeFileSync(woPath, JSON.stringify(wo, null, 2) + '\n', 'utf8');

console.log(`✔ ${done} 已办理`);
console.log('  route = ' + JSON.stringify(wo.route));
console.log('  next  = ' + JSON.stringify(wo.next));
if (stop !== undefined) console.log('  stage = blocked；blockedReason 已写入');
