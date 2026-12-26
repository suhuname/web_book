#!/usr/bin/env node
// xl-workorder-init：新建一段空白工作单（只写一份 JSON；不调模型、不花钱）
// 用法:
//   node .dsh/skills/xl-workorder-init/scripts/new-workorder.mjs --chapter 6 --segment 13 --title "片段名" [--aspect 16:9] [--out temp/x.json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const argv = process.argv.slice(2);

function flag(name) {
  const i = argv.indexOf('--' + name);
  if (i < 0) return undefined;
  const v = argv[i + 1];
  return v === undefined || v.startsWith('--') ? '' : v;
}
function die(msg, code = 1) { console.error('✘ ' + msg); process.exit(code); }

const chapter = Number(flag('chapter'));
const segment = Number(flag('segment'));
const aspect = flag('aspect') || '16:9';
const title = flag('title') || '';
if (flag('chapter') === undefined || !Number.isInteger(chapter) || chapter < 1) die('--chapter 必须是正整数');
if (flag('segment') === undefined || !Number.isInteger(segment) || segment < 1 || segment > 99) die('--segment 必须是 1–99 的整数');
if (!['16:9', '9:16', '1:1'].includes(aspect)) die('--aspect 只能是 16:9 / 9:16 / 1:1');
if (title.length > 120) die('--title 太长（>120 字）');

const SS = String(segment).padStart(2, '0');
const id = `ch${chapter}_seg${SS}`;
const relOut = flag('out') || `data/workorders/${id}.json`;
const outPath = path.isAbsolute(relOut) ? relOut : path.join(ROOT, relOut);
const chapterRel = `data/chapters/ch_${chapter}.json`;
if (!fs.existsSync(path.join(ROOT, chapterRel))) die(`章节文件不存在: ${chapterRel}`);
if (fs.existsSync(outPath)) die(`工作单已存在，拒绝覆盖: ${relOut}`);

const now = new Date().toISOString();
const wo = {
  schemaVersion: 1,
  id,
  chapter,
  segment,
  title,
  createdAt: now,
  updatedAt: now,
  stage: 'init',
  next: ['xl-storyboard-beats'],
  source: { chapterFile: chapterRel },
  params: {
    videoModel: 'opendesign:happywan-lite',
    resolution: '480p',
    durationSec: 5,
    aspectRatio: aspect,
    audioPolicy: 'subtitle-only',
    maxRetriesPerUnit: 2,
    frameModel: 'opendesign:nano-banana-3-lite',
    frameResolution: '1K',
    subtitleBurn: true,
    subtitleConvention: 'v4',
  },
  budgetUsd: 0,
  hardCapUsd: 0,
  costUsd: 0,
  units: [],
  frames: [],
  clips: [],
  attempts: [],
  checks: [],
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(wo, null, 2) + '\n', 'utf8');
const back = JSON.parse(fs.readFileSync(outPath, 'utf8'));
if (back.id !== id || back.stage !== 'init' || back.next[0] !== 'xl-storyboard-beats') die('回读校验失败', 2);
console.log(`✔ 已建 ${relOut}`);
console.log(`  id=${id}  stage=init  aspectRatio=${aspect}  audioPolicy=subtitle-only  costUsd=0`);
console.log('  下一步: xl-storyboard-beats（或 xl-skill-compose 排 route）');
