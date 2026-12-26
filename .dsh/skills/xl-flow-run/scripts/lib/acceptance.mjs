// xl-flow-run 验收判决表 acceptance.json（2026-12-27 验收机制）：
// 一张表只回答「能不能交付」：pass / warn（只记录，不阻断、不进回执待办）/ fail（带 action）/ pending（等模型判决）。
// 复用 qc.json 的实测证据（每项绑 artifact sha256），不另起第三套测量；warn 不进回执待办。
import fs from 'node:fs';
import path from 'node:path';
import { flowDir, readJsonSafe, sha256File } from './qc.mjs';
import { loadAcceptanceRubric, loadReviewCache, getCachedVerdict, ensureSheet } from './verdicts.mjs';

const relOf = (root, p) => path.relative(root, p).replace(/\\/g, '/');
const r6 = (x) => Math.round(Number(x) * 1e6) / 1e6;

export function acceptancePath(root, id) { return path.join(flowDir(root, id), 'acceptance.json'); }
export function batchAcceptancePath(root, label) { return path.join(root, 'temp', 'xl-flow', 'acceptance', `${label}.json`); }

function reasonForRawCheck(id) {
  if (id === 'truePeak') return 'audio_overload';
  if (['sttPresent', 'sttConfidence', 'textCoverage'].includes(id)) return 'no_voice';
  if (['narrationSilent', 'vadSilent'].includes(id)) return 'noise';
  return 'other';
}

/**
 * 由当前 workorder + qc.json 构造判决表（纯计算 + 生成缺失的 contact sheet；不写 acceptance.json 由调用方写）。
 * @returns acceptance record
 */
export function buildAcceptance({ root, wo, qc, now = new Date().toISOString() }) {
  const rubric = loadAcceptanceRubric(root);
  const rubricId = rubric.id;
  const post = ['stitched', 'logged', 'verified'].includes(wo.stage);
  const items = [], pending = [];
  const add = (it) => { items.push(it); return it; };

  // ---- 1) qc.json 的机械证据（逐项绑 artifact sha256）----
  for (const qu of qc.units || []) {
    for (const c of qu.checks || []) {
      add({ id: `${wo.id}/${qu.unit}/${c.id}`, wo: wo.id, unit: qu.unit, scope: 'raw', code: c.id, artifact: qu.clip || null, artifactSha: qu.sha256 || null,
        rubricVersion: qc.rubricVersion || null, status: c.verdict, measured: c.detail, threshold: null, owner: 'machine' });
    }
  }
  for (const c of qc.subtitle?.checks || []) {
    add({ id: `${wo.id}/subtitle/${c.id}`, wo: wo.id, unit: 'subtitle', scope: 'subtitle', code: c.id, artifact: wo.deliverables?.subtitlePath || null, artifactSha: null,
      rubricVersion: qc.rubricVersion || null, status: c.verdict, measured: c.detail, threshold: null, owner: 'machine' });
  }
  const finalRel = wo.deliverables?.finalPath || null;
  const finalAbs = finalRel ? path.join(root, finalRel) : null;
  const finalExists = !!(finalAbs && fs.existsSync(finalAbs));
  const finalSha = finalExists ? sha256File(finalAbs) : null;
  if (post) {
    if (qc.final) {
      for (const c of qc.final.checks || []) {
        add({ id: `${wo.id}/final/${c.id}`, wo: wo.id, unit: 'final', scope: 'final', code: c.id, artifact: qc.final.path || finalRel, artifactSha: finalSha,
          rubricVersion: qc.rubricVersion || null, status: c.verdict, measured: c.detail, threshold: null, owner: 'machine' });
      }
    } else {
      add({ id: `${wo.id}/final/finalQcMissing`, wo: wo.id, unit: 'final', scope: 'final', code: 'finalQcMissing', artifact: finalRel, artifactSha: finalSha,
        rubricVersion: null, status: 'fail', measured: '成片已到验收阶段但 qc.json 没有 final 项（先 flow audio-qc 再 verify）', threshold: null, owner: 'machine' });
    }
  }

  // ---- 2) 验收专属机械项：成本 / 重试 / 来源 / 成片 ----
  const attempts = Array.isArray(wo.attempts) ? wo.attempts : [];
  const attemptsSum = r6(attempts.reduce((s, a) => s + (Number(a.costUsd) || 0), 0));
  const costUsd = r6(wo.costUsd || 0), hardCap = r6(wo.hardCapUsd || 0);
  const costOk = Math.abs(attemptsSum - costUsd) <= 0.00051 && attemptsSum <= hardCap + 1e-9;
  add({ id: `${wo.id}/ledger/cost`, wo: wo.id, unit: null, scope: 'ledger', code: 'cost', artifact: null, artifactSha: null, rubricVersion: 'xl-cost-1',
    status: costOk ? 'pass' : 'fail', measured: `costUsd $${costUsd}；attempts 合计 $${attemptsSum}；hardCap $${hardCap}`, threshold: '|attempts−costUsd|≤0.00051 且 attempts≤hardCap', owner: 'machine' });

  const atc = (wo.units || []).map((u) => ({ unit: u.id, attemptCount: Number(u.attemptCount) || 0 }));
  const retryOk = atc.every((x) => x.attemptCount <= 3);
  add({ id: `${wo.id}/ledger/retry`, wo: wo.id, unit: null, scope: 'ledger', code: 'retry', artifact: null, artifactSha: null, rubricVersion: 'xl-cost-1',
    status: retryOk ? 'pass' : 'fail', measured: atc.map((x) => `${x.unit}:${x.attemptCount}`).join(' '), threshold: 'attemptCount≤3（最多重试 2 次）', owner: 'machine' });

  if (wo.stage !== 'clips') {
    const us = wo.units || [];
    const passUnits = us.filter((u) => u.status === 'pass');
    const srcMeasured = us.map((u) => { const c = [...(wo.clips || [])].reverse().find((x) => x.unit === u.id && x.status === 'pass'); return `${u.id}:${c ? path.basename(c.path) : '无 pass clip'}`; }).join(' ');
    add({ id: `${wo.id}/ledger/sources`, wo: wo.id, unit: null, scope: 'ledger', code: 'sources', artifact: null, artifactSha: null, rubricVersion: 'xl-sources-1',
      status: passUnits.length === us.length ? 'pass' : 'fail', measured: `${passUnits.length}/${us.length} units pass；${srcMeasured}`, threshold: '全部 units pass 且每 unit 有 pass clip（成片 3 条 raw 来源映射）', owner: 'machine' });
  }

  if (post) {
    if (!finalExists) {
      add({ id: `${wo.id}/final/finalFile`, wo: wo.id, unit: 'final', scope: 'final', code: 'finalFile', artifact: finalRel, artifactSha: null, rubricVersion: 'xl-final-1',
        status: 'fail', measured: `缺成片文件 ${finalRel || '(deliverables.finalPath 为空)'}`, threshold: '成片存在且可算 sha256', owner: 'machine' });
    } else {
      const st = fs.statSync(finalAbs);
      add({ id: `${wo.id}/final/finalFile`, wo: wo.id, unit: 'final', scope: 'final', code: 'finalFile', artifact: finalRel, artifactSha: finalSha, rubricVersion: 'xl-final-1',
        status: 'pass', measured: `sha256=${finalSha} bytes=${st.size}`, threshold: '成片存在且可算 sha256', owner: 'machine' });
    }
    const assRel = wo.deliverables?.subtitlePath || null;
    const timings = (wo.units || []).flatMap((u) => u.subtitleTimings || []);
    if (!assRel || !fs.existsSync(path.join(root, assRel))) {
      add({ id: `${wo.id}/final/assDialogueCount`, wo: wo.id, unit: 'final', scope: 'final', code: 'assDialogueCount', artifact: assRel, artifactSha: null, rubricVersion: 'xl-final-1',
        status: 'fail', measured: `缺 ASS 文件 ${assRel || ''}`, threshold: 'ASS Dialogue 行数 = subtitleTimings 条数', owner: 'machine' });
    } else {
      const assText = fs.readFileSync(path.join(root, assRel), 'utf8');
      const dialogue = (assText.match(/^Dialogue:\s*/gm) || []).length;
      add({ id: `${wo.id}/final/assDialogueCount`, wo: wo.id, unit: 'final', scope: 'final', code: 'assDialogueCount', artifact: assRel, artifactSha: null, rubricVersion: 'xl-final-1',
        status: dialogue === timings.length ? 'pass' : 'fail', measured: `ASS Dialogue ${dialogue} 条 vs subtitleTimings ${timings.length} 条`, threshold: '相等', owner: 'machine' });
    }
    if (wo.stage === 'verified') {
      add({ id: `${wo.id}/ledger/finalized`, wo: wo.id, unit: null, scope: 'ledger', code: 'finalized', artifact: finalRel, artifactSha: finalSha, rubricVersion: 'xl-final-1',
        status: 'pass', measured: 'stage=verified（finalize 已写 verify.md / ledger / PROGRESS）', threshold: 'stage=verified', owner: 'machine' });
    }
  }

  // ---- 3) 模型只判 4 类硬失败（按 clip sha + rubric 缓存 / 旧 verified 沿用旧 clip-review pass）----
  const cache = loadReviewCache(root);
  const legacyPass = ['review', 'stitched', 'logged', 'verified'].includes(wo.stage)
    && (wo.checks || []).some((c) => c.gate === 'xl-clip-review' && c.status === 'pass');
  for (const u of wo.units || []) {
    const qu = (qc.units || []).find((x) => x.unit === u.id);
    const sha = qu?.sha256 || null;
    if (!sha) continue; // 缺 clip：qc 的 file check 已 fail
    const ent = getCachedVerdict(cache, sha, rubric);
    if (ent) {
      const ok = ent.verdict === 'pass';
      add({ id: `${wo.id}/${u.id}/visual`, wo: wo.id, unit: u.id, scope: 'raw', code: ok ? 'clip_review' : `clip_review:${ent.code}`, artifact: qu.clip || null, artifactSha: sha,
        rubricVersion: rubricId, status: ok ? 'pass' : 'fail',
        measured: ok ? `pass（review-cache ${ent.judgedAt || ''}）` : `reject ${ent.code}${ent.frame ? '@' + ent.frame : ''}（review-cache ${ent.judgedAt || ''}）`,
        threshold: rubric.visual.rule, owner: 'model' });
    } else if (legacyPass) {
      add({ id: `${wo.id}/${u.id}/visual`, wo: wo.id, unit: u.id, scope: 'raw', code: 'clip_review', artifact: qu.clip || null, artifactSha: sha,
        rubricVersion: rubricId, status: 'pass', measured: 'legacy：旧流程 xl-clip-review pass（旧 verified 不回改，不重看图）', threshold: rubric.visual.rule, owner: 'model' });
    } else {
      const clipAbs = path.join(root, qu.clip || '');
      const sh = ensureSheet({ root, wo, unit: u, clipAbs, clipSha: sha, rubric });
      pending.push({
        id: `${wo.id}/${u.id}/visual`, wo: wo.id, unit: u.id, kind: 'clip_review', clipSha: sha,
        rubric: rubricId, sheet: sh.ok ? sh.sheet : null, sheetSha: sh.ok ? sh.sheetSha : null, frames: Number(rubric.visual.sheet.frames) || 4,
        expect: { action: String(u.action || '').slice(0, 300), subtitle: String(u.subtitle || '').slice(0, 300) }, refs: u.refs || [],
        hardFails: Object.keys(rubric.visual.hardFails || {}), ...(sh.ok ? {} : { error: sh.error }),
      });
      add({ id: `${wo.id}/${u.id}/visual`, wo: wo.id, unit: u.id, scope: 'raw', code: 'clip_review', artifact: qu.clip || null, artifactSha: sha,
        rubricVersion: rubricId, status: 'pending', measured: sh.ok ? `待模型判：${sh.sheet}（4 帧，从左到右 1–4）` : `contact sheet 失败：${sh.error}`, threshold: rubric.visual.rule, owner: 'model' });
    }
  }

  // ---- 4) 汇总：fail 优先，其次 pending，否则 pass；warn 只记录不阻断 ----
  const counts = { pass: 0, warn: 0, fail: 0, pending: 0 };
  for (const it of items) counts[it.status] = (counts[it.status] || 0) + 1;
  const blockers = [];
  for (const it of items.filter((x) => x.status === 'fail')) {
    const b = { workorder: wo.id, unit: it.unit && !['final', 'subtitle'].includes(it.unit) ? it.unit : null, code: it.code, detail: String(it.measured || '').slice(0, 300) };
    if (it.scope === 'raw' && it.owner === 'model') {
      const code = (/^clip_review:(.+)$/.exec(it.code) || [])[1] || 'other';
      const fm = /@(\d+)/.exec(it.measured || '');
      b.action = { kind: 'reject_unit', reasonCode: code, ...(fm ? { frame: Number(fm[1]) } : {}) };
    } else if (it.scope === 'raw') {
      b.action = { kind: 'reject_unit', reasonCode: reasonForRawCheck(it.code) };
    } else if (it.scope === 'subtitle') {
      b.action = { kind: 'rerun_stage', stage: 'subtitles' };
    } else if (it.scope === 'final') {
      b.action = { kind: 'rerun_stage', stage: 'stitch' };
    } else if (it.code === 'sources') {
      b.action = { kind: 'rerun_stage', stage: 'videos' };
    } else {
      b.action = { kind: 'stop_manual' };
    }
    if (b.action.kind === 'reject_unit') b.action.hint = `flow reject --workorder ${wo.id} --unit ${b.unit} --reason-code ${b.action.reasonCode} → flow videos → flow finish`;
    blockers.push(b);
  }
  const decision = counts.fail > 0 ? 'fail' : (counts.pending > 0 ? 'pending' : 'pass');

  return {
    schema: 1, kind: 'xl-acceptance', workorder: wo.id, stage: wo.stage, woUpdatedAt: wo.updatedAt || null, generatedAt: now, rubric: rubricId,
    decision, counts, items, blockers, pending,
    warningCount: counts.warn, costUsd, final: finalExists ? { path: finalRel, sha256: finalSha, bytes: fs.statSync(finalAbs).size } : null,
  };
}

export function writeAcceptance(root, rec) {
  const p = acceptancePath(root, rec.workorder);
  rec.path = relOf(root, p);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(rec, null, 2) + '\n', 'utf8');
  return rec;
}

export function readAcceptance(root, id) { return readJsonSafe(acceptancePath(root, id), null); }

/** 回执用短摘要（不带 items 明细；warn 只给数字）。 */
export function acceptanceBrief(rec) {
  if (!rec) return null;
  return { decision: rec.decision, counts: rec.counts, warningCount: rec.warningCount ?? rec.counts?.warn ?? 0, pending: (rec.pending || []).length, blockerCount: (rec.blockers || []).length, path: rec.path || null };
}

/** 批量判决表：汇总每单 acceptance（一次写 temp/xl-flow/acceptance/<batchLabel>.json）。 */
export function writeBatchAcceptance(root, label, records) {
  const counts = { pass: 0, warn: 0, fail: 0, pending: 0 };
  for (const r of records) for (const k of Object.keys(counts)) counts[k] += Number(r?.counts?.[k] || 0);
  const blockers = records.flatMap((r) => r.blockers || []);
  const pending = records.flatMap((r) => r.pending || []);
  const decision = blockers.length ? 'fail' : pending.length ? 'pending' : (records.length ? 'pass' : 'pending');
  const rec = {
    schema: 1, kind: 'xl-acceptance-batch', batch: label, generatedAt: new Date().toISOString(), rubric: loadAcceptanceRubric(root).id,
    decision, counts, blockers, pending,
    workorders: records.map((r) => ({ workorder: r.workorder, stage: r.stage, decision: r.decision, counts: r.counts, final: r.final || null, path: r.path || null })),
  };
  const p = batchAcceptancePath(root, label);
  rec.path = relOf(root, p);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(rec, null, 2) + '\n', 'utf8');
  return rec;
}
