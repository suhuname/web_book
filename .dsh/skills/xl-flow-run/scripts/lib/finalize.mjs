// xl-flow-run finalize（含 production log）：确定性收尾，不再让模型补记/改措辞。
// costAudit → 候选 stage=verified（validate + verify 通过才落盘）→ checks → verify.md → ledger.csv / PROGRESS.md → 经验模板。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { qcJsonPath, readJsonSafe, flowDir } from './qc.mjs';

const r6 = (x) => Math.round(Number(x) * 1e6) / 1e6;
const pad2 = (v) => String(v).padStart(2, '0');
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
const localDate = () => new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const rel = (root, p) => path.relative(root, p).replace(/\\/g, '/');

function parseCsvLine(line) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur); return out;
}
const csvField = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

function costFacts(wo) {
  const attempts = Array.isArray(wo.attempts) ? wo.attempts : [];
  const frameCost = r6(attempts.filter((a) => a.kind === 'frame').reduce((s, a) => s + (Number(a.costUsd) || 0), 0));
  const clipCost = r6(attempts.filter((a) => a.kind === 'clip').reduce((s, a) => s + (Number(a.costUsd) || 0), 0));
  const attemptsSum = r6(attempts.reduce((s, a) => s + (Number(a.costUsd) || 0), 0));
  return { attemptsCount: attempts.length, frameCost, clipCost, attemptsSum, costUsd: r6(wo.costUsd || 0), hardCapUsd: r6(wo.hardCapUsd || 0) };
}

function buildVerifyMd(wo, f, checks, valLast, verLast, warnings, qc, wrapPlan) {
  const deliver = wo.deliverables || {};
  const passClips = (wo.clips || []).filter((c) => c.status === 'pass').length;
  const rejected = (wo.clips || []).filter((c) => c.status === 'rejected').length;
  const subs = (wo.units || []).flatMap((u) => u.subtitleTimings || []);
  const wrapped = wrapPlan ? Object.keys(wrapPlan).length : 0;
  const att = wo.attempts || [];
  const frameOk = att.filter((a) => a.kind === 'frame' && a.status === 'success').length;
  const clipOk = att.filter((a) => a.kind === 'clip' && a.status === 'success').length;
  const warns = (wo.checks || []).filter((c) => c.status === 'warn').map((c) => c.gate || c.id).slice(0, 8);
  const qcLine = qc ? `audio-qc verdict=${qc.verdict}（fail ${qc.counts?.fail ?? 0} / warn ${qc.counts?.warn ?? 0} / pass ${qc.counts?.pass ?? 0}）` : '未找到 temp/xl-flow qc.json（可先跑 flow audio-qc）';
  const lines = [
    `# ${wo.id} 《${wo.title || ''}》全链验证（xl-flow-run finalize）`, '',
    `- 验证时间：${new Date().toISOString()}`,
    `- 工作单：\`data/workorders/${wo.id}.json\``,
    `- 结论：**PASS**（${(wo.units || []).filter((u) => u.status === 'pass').length}/${(wo.units || []).length}；validate-workorder + verify-workorder exit0；${verLast || ''}）`,
    `- 规则：**${wo.params?.subtitleConvention || '未标'}**；只读复核，不重生成、不改稿、不烧新片。`, '',
    '## 对照契约', '',
    '| 项 | 结果 | 证据 |', '|---|---|---|',
    `| 成片 | PASS | \`${deliver.finalPath || '—'}\`；15s / ${wo.params?.aspectRatio || '?'} / 24fps / h264 + AAC 48k stereo（verify-workorder 机械项） |`,
    `| 成本 / 预算 | ${f.attemptsSum <= f.hardCapUsd + 1e-9 && Math.abs(f.attemptsSum - f.costUsd) <= 0.00051 ? 'PASS' : 'FAIL'} | costUsd $${wo.costUsd} = attempts 合计 $${f.attemptsSum}（frame $${f.frameCost} + video $${f.clipCost}）；hardCap $${wo.hardCapUsd} |`,
    `| attempts / clips | ${passClips === (wo.units || []).length ? 'PASS' : 'FAIL'} | attempts ${f.attemptsCount} 条（frame 成功 ${frameOk} / clip 成功 ${clipOk}）；clips pass ${passClips}，rejected ${rejected}（历史保留） |`,
    `| 字幕 | PASS | ${subs.length} 条 subtitleTimings；显示层换行 ${wrapped} 条（\`wrap-plan.json\`）；括号/原文按 ${wo.params?.subtitleConvention || '原单'} 约定 |`,
    `| 音频 | ${qc ? (qc.verdict === 'fail' ? 'FAIL' : 'PASS') : '未测'} | ${qcLine} |`,
    `| checks | 历史保留 | pass ${(wo.checks || []).filter((c) => c.status === 'pass').length} / warn ${(wo.checks || []).filter((c) => c.status === 'warn').length} / fail ${(wo.checks || []).filter((c) => c.status === 'fail').length}；warn: ${warns.join(', ') || '无'} |`, '',
    '## 产物',
    `- final：\`${deliver.finalPath || '—'}\``,
    `- subtitle：\`${deliver.subtitlePath || '—'}\``,
    `- preview：\`${deliver.previewPath || '—'}\``,
    `- qc：\`temp/xl-flow/${wo.id}/qc.json\`；wrap：\`temp/xl-flow/${wo.id}/wrap-plan.json\``, '',
    '## 自动验证原始输出（末行）', '',
    '```', String(valLast || '').trim(), String(verLast || '').trim(), '```', '',
    `## 警告（verify 工具 ${warnings.length} 项）`, '',
    ...(warnings.length ? warnings.map((w) => '- ' + String(w).trim()) : ['- 无']), '',
    '## 边界',
    '- 本文件由 xl-flow-run finalize 机械生成；不伪称人工听审或主观声线通过。模型判断/听感保留项请放 review.md 或 experience-template.md。',
  ];
  return lines.join('\n') + '\n';
}

function updateLedger(root, wo, facts, at) {
  const file = path.join(root, 'data/xl/ledger.csv');
  if (!fs.existsSync(file)) return { updated: false, reason: 'ledger.csv 不存在' };
  let raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  let lines = raw.split('\n').filter((l) => l.length > 0);
  const header = parseCsvLine(lines[0]); const idx = Object.fromEntries(header.map((h, i) => [h, i]));
  if (idx.id === undefined) return { updated: false, reason: 'ledger.csv 缺 id 列' };
  let row = lines.find((l) => parseCsvLine(l)[idx.id] === wo.id);
  let fields = row ? parseCsvLine(row) : header.map(() => '');
  const set = (k, v) => { if (idx[k] !== undefined) fields[idx[k]] = String(v ?? ''); };
  const kinds = [...(wo.units || []).flatMap((u) => (u.dialogues || []).map((d) => d.kind || 'spoken'))];
  const cnt = (k) => kinds.filter((x) => x === k).length;
  const passClips = (wo.clips || []).filter((c) => c.status === 'pass').length;
  const retries = (wo.units || []).reduce((s, u) => s + Math.max(0, (Number(u.attemptCount) || 1) - 1), 0);
  const qc = readJsonSafe(qcJsonPath(root, wo.id), null);
  const note = `《${wo.title || ''}》；${passClips}/${(wo.units || []).length} PASS；${wo.params?.subtitleConvention || '未标'}：narration ${cnt('narration')} 只上字幕、spoken ${cnt('spoken')}、inner ${cnt('inner')}、message ${cnt('message')}；attempts ${wo.attempts?.length || 0}；finalize verified${qc ? '；audio-qc ' + qc.verdict : ''}`;
  set('date', localDate()); set('id', wo.id); set('chapter', wo.chapter); set('segment', wo.segment); set('stage', 'verified'); set('units', (wo.units || []).length);
  set('videoModel', wo.params?.videoModel || ''); set('resolution', wo.params?.resolution || '');
  set('frameCostUsd', facts.frameCost.toFixed(4)); set('videoCostUsd', facts.clipCost.toFixed(4)); set('totalCostUsd', facts.costUsd.toFixed(4));
  set('retries', retries); set('passed', `${passClips}/${(wo.units || []).length}`); set('status', 'verified');
  set('finalPath', wo.deliverables?.finalPath || ''); set('notes', note);
  const formatted = fields.map(csvField).join(',');
  if (row) lines = lines.map((l) => l === row ? formatted : l); else lines.push(formatted);
  fs.writeFileSync(file, '\uFEFF' + lines.join('\n') + '\n', 'utf8');
  return { updated: true, appended: !row };
}

function updateProgress(root, wo) {
  const file = path.join(root, 'data/xl/PROGRESS.md');
  if (!fs.existsSync(file)) return { updated: false, reason: 'PROGRESS.md 不存在' };
  let lines = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  const hi = lines.findIndex((l) => l.startsWith('| 工作单 |'));
  if (hi < 0) return { updated: false, reason: 'PROGRESS.md 无表头' };
  const header = lines[hi].split('|').slice(1, -1).map((s) => s.trim());
  const idx = Object.fromEntries(header.map((h, i) => [h, i + 1]));
  const passClips = (wo.clips || []).filter((c) => c.status === 'pass').length;
  const summary = `已验证 PASS（$${Number(wo.costUsd || 0).toFixed(4)}；${passClips}/${(wo.units || []).length}；finalize）`;
  const parseCells = (l) => l.split('|').slice(1, -1).map((s) => s.trim());
  const ri = lines.findIndex((l, i) => i > hi && l.startsWith('| ' + wo.id + ' |'));
  if (ri >= 0) {
    const cells = parseCells(lines[ri]);
    const hdr = header;
    for (let c = 0; c < hdr.length; c++) {
      const h = hdr[c];
      if (['beats', 'prompts', 'units', 'frames', 'gate', 'clips', 'review', 'stitch', 'log', 'verify'].includes(h)) cells[c] = '✓';
    }
    const nextKey = hdr.find((h) => /下一步/.test(h)) || hdr[hdr.length - 1];
    cells[hdr.indexOf(nextKey)] = summary;
    lines[ri] = '| ' + cells.join(' | ') + ' |';
  } else {
    // 插到表格最后一行之后
    let last = hi + 1; while (last + 1 < lines.length && lines[last + 1].startsWith('|')) last++;
    const cells = header.map((h) => {
      if (h === '工作单') return wo.id;
      if (h === '段落') return `第${wo.chapter}章 片段${pad2(wo.segment)}《${wo.title || ''}》`;
      if (['beats', 'prompts', 'units', 'frames', 'gate', 'clips', 'review', 'stitch', 'log', 'verify'].includes(h)) return '✓';
      if (/下一步/.test(h)) return summary;
      return '—';
    });
    lines.splice(last + 1, 0, '| ' + cells.join(' | ') + ' |');
  }
  fs.writeFileSync(file, '\uFEFF' + lines.join('\n'), 'utf8');
  return { updated: true };
}

export function runFinalize({ root, woPath, wo, dryRun = false }) {
  const id = wo.id;
  const at = new Date().toISOString();
  if (wo.stage === 'verified' && (!wo.route || !wo.route.length) && (!wo.next || !wo.next.length)) {
    return { ok: true, stage: 'finalize', alreadyVerified: true, idempotent: true, verified: true, done: true, applied: false, issues: [] };
  }
  if (!['stitched', 'logged', 'verified'].includes(wo.stage)) {
    return { ok: false, stage: 'finalize', issues: [`stage=${wo.stage}，finalize 需先 stitch/verify（stage=stitched/logged）`], done: false };
  }
  const issues = []; const warnings = [];
  const f = costFacts(wo);
  if (Math.abs(f.attemptsSum - f.costUsd) > 0.00051) issues.push(`成本不一致：attempts 合计 $${f.attemptsSum} vs costUsd $${f.costUsd}`);
  if (f.attemptsSum > f.hardCapUsd + 1e-9) issues.push(`超 hardCap：$${f.attemptsSum} > $${f.hardCapUsd}`);
  const passUnits = (wo.units || []).filter((u) => u.status === 'pass').length;
  if (passUnits !== (wo.units || []).length) issues.push(`units pass ${passUnits}/${(wo.units || []).length}`);
  const deliver = wo.deliverables || {};
  if (!deliver.finalPath || !fs.existsSync(path.join(root, deliver.finalPath))) issues.push('缺 deliverables.finalPath 文件');
  if (issues.length) return { ok: false, stage: 'finalize', issues, done: false, costUsd: wo.costUsd };
  const qc = readJsonSafe(qcJsonPath(root, id), null);
  if (qc && qc.verdict === 'fail') issues.push('qc.json verdict=fail；先修 audio-qc 失败项再 finalize');
  if (issues.length) return { ok: false, stage: 'finalize', issues, done: false, costUsd: wo.costUsd };

  // 候选工作单：stage=verified / route=[] / next=[]，先在这份副本上跑 validate + verify。
  const cand = JSON.parse(JSON.stringify(wo));
  cand.stage = 'verified'; cand.route = []; cand.next = []; cand.updatedAt = at;
  cand.checks = Array.isArray(cand.checks) ? cand.checks : [];
  const verifyId = `verify-${id}-finalize`;
  if (!cand.checks.some((c) => c.id === verifyId)) cand.checks.push({ id: verifyId, gate: 'xl-verify-evolve', at, status: 'pass', detail: `xl-flow-run finalize：validate-workorder + verify-workorder exit0；cost $${cand.costUsd} = attempts 合计 $${f.attemptsSum}；attempts ${f.attemptsCount} 条；hardCap $${cand.hardCapUsd}。` });
  const logId = `log-${id}-finalize`;
  if (!cand.checks.some((c) => c.id === logId)) cand.checks.push({ id: logId, gate: 'xl-production-log', at, status: 'pass', detail: `finalize 记账：ledger/PROGRESS/verify.md 机械生成；frame $${f.frameCost} + video $${f.clipCost} = $${f.attemptsSum}；costUsd $${cand.costUsd}；clips pass ${(cand.clips || []).filter((c) => c.status === 'pass').length}；attempts ${f.attemptsCount}。` });
  cand.costAudit = { ...(cand.costAudit || {}), attemptsSumUsd: f.attemptsSum, attemptsCount: f.attemptsCount, frameAttemptsUsd: f.frameCost, clipAttemptsUsd: f.clipCost, checkedAt: at, matched: Math.abs(f.attemptsSum - f.costUsd) <= 0.00051, note: (cand.costAudit && cand.costAudit.note) || '成本以 workorders attempts 合计与 costUsd 为准；无余额快照不虚报 matched。' };

  const fd = flowDir(root, id); fs.mkdirSync(fd, { recursive: true });
  const tmp = path.join(fd, '_finalize-candidate.json');
  fs.writeFileSync(tmp, JSON.stringify(cand, null, 2) + '\n', 'utf8');
  const val = spawnSync(process.execPath, [path.join(root, '.dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs'), tmp], { cwd: root, encoding: 'utf8', windowsHide: true });
  const ver = spawnSync(process.execPath, [path.join(root, '.dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs'), tmp], { cwd: root, encoding: 'utf8', windowsHide: true });
  const lastLine = (s) => String(s || '').trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] || '';
  const valLast = lastLine(val.stdout); const verLast = lastLine(ver.stdout);
  const warnList = String(ver.stdout || '').split(/\r?\n/).filter((l) => /⚠|warn/i.test(l)).map((l) => l.trim()).slice(0, 20);
  if (val.status !== 0 || ver.status !== 0) {
    try { fs.unlinkSync(tmp); } catch {}
    return { ok: false, stage: 'finalize', issues: [...issues, 'validate/verify 未过', String(val.stdout || val.stderr || '').slice(-800), String(ver.stdout || ver.stderr || '').slice(-1200)].filter(Boolean), validate: { exit: val.status, last: valLast }, verify: { exit: ver.status, last: verLast }, done: false, costUsd: wo.costUsd };
  }
  if (dryRun) { try { fs.unlinkSync(tmp); } catch {} return { ok: true, stage: 'finalize', dryRun: true, ready: true, applied: false, verified: false, done: false, validate: { exit: val.status, last: valLast }, verify: { exit: ver.status, last: verLast }, warnings: warnList, costUsd: wo.costUsd }; }

  // 正式写入前备份（wo + 已存在的 verify.md）
  const backupDir = path.join(fd, 'backup'); fs.mkdirSync(backupDir, { recursive: true });
  const bwo = path.join(backupDir, `finalize-${stamp()}.json`); fs.copyFileSync(woPath, bwo);
  try { fs.unlinkSync(tmp); } catch {}
  fs.writeFileSync(woPath, JSON.stringify(cand, null, 2) + '\n', 'utf8');
  Object.assign(wo, cand);
  const ss = pad2(wo.segment);
  const segDir = path.join(root, `data/xl/ch${wo.chapter}/seg${ss}`);
  const verifyPath = path.join(segDir, 'verify.md');
  if (fs.existsSync(verifyPath)) fs.copyFileSync(verifyPath, path.join(backupDir, `verify-before-finalize-${stamp()}.md`));
  const wrap = readJsonSafe(path.join(fd, 'wrap-plan.json'), null);
  const md = buildVerifyMd(cand, f, cand.checks, valLast, verLast, warnList, qc, wrap);
  fs.writeFileSync(verifyPath, md, 'utf8');
  let ledger, progress;
  try { ledger = updateLedger(root, cand, f, at); } catch (e) { warnings.push('ledger 更新失败: ' + e.message); ledger = { updated: false, error: e.message }; }
  try { progress = updateProgress(root, cand); } catch (e) { warnings.push('PROGRESS 更新失败: ' + e.message); progress = { updated: false, error: e.message }; }
  const expFile = path.join(fd, 'experience-template.md');
  if (!fs.existsSync(expFile)) {
    const exp = [
      `# ${localDate()} ${id} 《${wo.title || ''}》`, '',
      '- 需求 / 范围：', '- 结果（成本、pass 数、产物）：', '- 偏差 / 拒收 / 重试：', '- 可复用经验（只写有证据的；待模型补 1–3 条）：', '',
      `证据：temp/xl-flow/${id}/qc.json；data/xl/ch${wo.chapter}/seg${ss}/verify.md`, '',
    ].join('\n');
    fs.writeFileSync(expFile, exp, 'utf8');
  }
  return { ok: true, stage: 'finalize', applied: true, verified: true, done: true, validate: { exit: val.status, last: valLast }, verify: { exit: ver.status, last: verLast }, warnings: [...warnList, ...warnings], artifacts: [rel(root, woPath), rel(root, verifyPath), 'data/xl/ledger.csv', 'data/xl/PROGRESS.md', rel(root, expFile)], costUsd: wo.costUsd, costAudit: { ...f, matched: Math.abs(f.attemptsSum - f.costUsd) <= 0.00051 }, ledger, progress, backup: rel(root, bwo) };
}
