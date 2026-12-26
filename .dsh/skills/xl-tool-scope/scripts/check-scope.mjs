#!/usr/bin/env node
// xl-tool-scope：检查 xl-video 预设在某会话里实际露出的工具 / 指令 / 技能面。
// 用法: node .dsh/skills/xl-tool-scope/scripts/check-scope.mjs [--session <id|current>]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
const out = (o, code = 0) => { console.log(JSON.stringify(o)); process.exit(code); };

const presetYml = fs.readFileSync(path.join(ROOT, '.dsh/xl-video-preset/cordis.patch.yml'), 'utf8');
const yl = presetYml.replace(/\r\n/g, '\n').split('\n');
const ai = yl.findIndex((l) => l.trim() === 'allow:');
const allow = [];
if (ai >= 0) for (let i = ai + 1; i < yl.length; i++) { const m = /^\s+-\s+([\w:._-]+)\s*$/.exec(yl[i]); if (!m) break; allow.push(m[1]); }
const allowSet = new Set(allow);

const videoDir = path.join(ROOT, '.dsh/video-skills');
let links = [];
try { links = fs.readdirSync(videoDir).filter((n) => { try { return fs.lstatSync(path.join(videoDir, n)).isSymbolicLink(); } catch { return false; } }); } catch {}
const skillsAll = fs.readdirSync(path.join(ROOT, '.dsh/skills'), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name.startsWith('xl-')).map((e) => e.name);
const eligible = skillsAll.filter((n) => !/^xl-(write|web|old)-/.test(n) && fs.existsSync(path.join(ROOT, '.dsh/skills', n, 'SKILL.md'))).sort();
const linkExtra = links.filter((n) => !eligible.includes(n));
const linkMissing = eligible.filter((n) => !links.includes(n));
const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf8');
const staticOk = links.length > 0 && linkExtra.length === 0 && linkMissing.length === 0 && [...agents].length <= 5000 && allow.length > 0;
const res = {
  ok: staticOk, allowCount: allow.length, videoSkillsCount: links.length, expectedVideoSkills: eligible.length,
  linkMissing, linkExtra, agentsChars: [...agents].length, agentsBytes: Buffer.byteLength(agents, 'utf8'),
};

if (!args.includes('--session')) {
  res.hint = '加 --session <id|current> 看真实会话首轮（工具数 / 非白名单 / tokens）';
  out(res);
}

// ---- session ----
function readFrames(buf) {
  const outs = []; let p = 0;
  while (p + 4 <= buf.length) {
    const magic = buf.readUInt32LE(p);
    if (magic >= 0x184d2a50 && magic <= 0x184d2a5f) { const size = buf.readUInt32LE(p + 4); p += 8 + size; continue; }
    if (magic !== 0xfd2fb528) break;
    let q = p + 4; const fhd = buf[q++]; const fcsFlag = fhd >> 6; const single = (fhd >> 5) & 1; const checksum = (fhd >> 2) & 1; const didFlag = fhd & 3;
    if (!single) q += 1; q += [0, 1, 2, 4][didFlag]; q += fcsFlag === 0 ? (single ? 1 : 0) : [0, 2, 4, 8][fcsFlag];
    while (true) { const bh = buf[q] | (buf[q + 1] << 8) | (buf[q + 2] << 16); q += 3; const last = bh & 1; const type = (bh >> 1) & 3; const size = bh >>> 3; q += type === 1 ? 1 : size; if (last) break; }
    if (checksum) q += 4;
    try { outs.push(zlib.zstdDecompressSync(buf.subarray(p, q))); } catch {}
    p = q;
  }
  return Buffer.concat(outs).toString('utf8');
}
function findSession(spec) {
  if (spec === 'current') spec = process.env.DSH_SESSION_ID;
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  const root = path.join(home, 'sessions');
  let hit = null;
  for (const proj of fs.readdirSync(root)) {
    let dirs = []; try { dirs = fs.readdirSync(path.join(root, proj)); } catch { continue; }
    for (const d of dirs) if (d === spec || d === 'session-' + spec || d.includes(spec)) { hit = path.join(root, proj, d); break; }
    if (hit) break;
  }
  if (!hit) return null;
  const f = fs.readdirSync(hit).find((x) => x.endsWith('.zstd')) || fs.readdirSync(hit).find((x) => x.endsWith('.jsonl'));
  return f ? path.join(hit, f) : null;
}
const spec = flag('session') || process.env.DSH_SESSION_ID;
const file = findSession(spec);
if (!file) out({ ...res, ok: false, error: '找不到会话日志: ' + spec }, 1);
const text = file.endsWith('.zstd') ? readFrames(fs.readFileSync(file)) : fs.readFileSync(file, 'utf8');
const objs = text.split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const meta = objs.find((o) => o.type === 'session') || {};
const header = objs.find((o) => o.type === 'request/header')?.data?.header;
const tools = (header?.tools || []).map((t) => t.name);
const firstAssistantIdx = objs.findIndex((o) => o.type === 'assistant/message');
const firstAssistant = objs[firstAssistantIdx] || null;
const pre = firstAssistantIdx < 0 ? [] : objs.slice(0, firstAssistantIdx);
const sys = pre.filter((o) => o.type === 'system/message');
const users = pre.filter((o) => o.type === 'user/message');
const textOf = (o) => (o.data?.message?.content || o.data?.content || []).map((c) => c.text || '').join('');
const sysChars = sys.reduce((a, o) => a + textOf(o).length, 0);
let instructionChars = 0, skillCatalogChars = 0, otherUserChars = 0;
let skills = [];
for (const u of users) {
  const t = textOf(u);
  if (t.includes('<available_skills>')) {
    skillCatalogChars += t.length;
    for (const m of t.matchAll(/^- `([^`]+)`:/gm)) skills.push(m[1]);
  } else if (t.includes('workspace instructions') || t.includes('Instructions from:')) instructionChars += t.length;
  else otherUserChars += t.length;
}
skills = [...new Set(skills)];
const usage = firstAssistant?.data?.usage || {};
const ctx = (usage.inputTokens || 0) + (usage.cacheReadTokens || 0) + (usage.cacheWriteTokens || 0);
const unlisted = tools.filter((n) => !allowSet.has(n));
const missing = allow.filter((n) => !tools.includes(n));
const skillOutside = skills.filter((n) => !links.includes(n));
const ok = res.ok && meta.agentPreset === 'xl-video' && tools.length > 0 && unlisted.length === 0 && skillOutside.length === 0;
out({
  ...res, ok,
  session: {
    sessionId: meta.id, preset: meta.agentPreset || null, toolsCount: tools.length,
    unlistedTools: unlisted, missingAllowed: missing,
    firstStepContextTokens: ctx, firstStepOutputTokens: usage.outputTokens || 0, firstStepTotalTokens: usage.totalTokens || 0,
    reasoningEffort: header?.config?.reasoningEffort ?? null, model: header?.config?.model ?? null,
    systemChars: sysChars, instructionChars, skillCatalogChars, otherUserChars,
    skillsCount: skills.length, skillsOutsideVideo: skillOutside,
    skills,
  },
});
process.exitCode = ok ? 0 : 1;
