// xl-flow-run · OpenTV Studio 本地 HTTP helper（从 temp/xl-batch/otv.mjs 收编，零依赖）。
// Origin: opentv status → data.studio.origin；默认 http://127.0.0.1:41730，可用 OTV_ORIGIN 覆盖。
import fs from 'node:fs/promises';
import path from 'node:path';

export const ORIGIN = process.env.OTV_ORIGIN || 'http://127.0.0.1:41730';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(method, route, body, { raw = false, headers = {} } = {}) {
  const h = { ...headers };
  let payload;
  if (body !== undefined) {
    if (body instanceof Uint8Array || typeof body === 'string' || body instanceof ArrayBuffer) payload = body;
    else if (typeof FormData !== 'undefined' && body instanceof FormData) payload = body;
    else { h['content-type'] = 'application/json'; payload = JSON.stringify(body); }
  }
  let res, text;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try { res = await fetch(ORIGIN + route, { method, headers: h, body: payload }); text = await res.text(); break; }
    catch (e) { if (method === 'GET' && attempt < 6) { await sleep(800 * attempt); continue; } throw e; }
  }
  if (raw) return { res, text };
  let data; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const err = new Error(`${method} ${route} -> HTTP ${res.status}: ${String(text).slice(0, 500)}`);
    err.status = res.status; err.data = data; throw err;
  }
  return data;
}

export async function getCanvas(projectId, canvasId = 'canvas-1') {
  const d = await api('GET', `/api/projects/${projectId}/canvases/${canvasId}`);
  return d.canvas ?? d;
}
export async function putCanvas(projectId, canvasId, patch) {
  const d = await api('PUT', `/api/projects/${projectId}/canvases/${canvasId}`, patch);
  return d.canvas ?? d;
}
export async function getProject(projectId) { const d = await api('GET', `/api/projects/${projectId}`); return d.project ?? d; }

export async function waitJob(projectId, jobId, { timeoutMs = 1800000, label = jobId, onTick, pollMs = 2000 } = {}) {
  const start = Date.now();
  let last = '';
  for (;;) {
    let d;
    try { d = await api('GET', `/api/jobs/${jobId}?projectId=${encodeURIComponent(projectId)}`); }
    catch (e) { if (e.status === 404) { await sleep(1000); continue; } throw e; }
    const job = d.job ?? d;
    const status = job.status ?? 'unknown';
    if (status !== last) { last = status; if (onTick) onTick({ status, elapsedMs: Date.now() - start }); }
    if (['completed', 'failed', 'cancelled', 'error', 'succeeded'].includes(status)) return { job, result: d.result ?? null };
    if (Date.now() - start > timeoutMs) throw new Error(`job timeout: ${jobId} after ${timeoutMs}ms`);
    await sleep(pollMs);
  }
}

export async function readJson(file) { return JSON.parse((await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, '')); }
export async function writeJson(file, value) { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, JSON.stringify(value, null, 2) + '\n', 'utf8'); }

export async function uploadAsset(projectId, filePath, { filename, kind, category, role, canvasId, nodeId } = {}) {
  const form = new FormData();
  const buf = await fs.readFile(filePath);
  const name = filename || path.basename(filePath);
  const mime = name.toLowerCase().endsWith('.png') ? 'image/png' : name.toLowerCase().endsWith('.jpg') || name.toLowerCase().endsWith('.jpeg') ? 'image/jpeg' : name.toLowerCase().endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream';
  form.append('file', new Blob([buf], { type: mime }), name);
  for (const [k, v] of Object.entries({ kind, category, role, canvasId, nodeId })) if (v !== undefined) form.append(k, String(v));
  const sent = await fetch(ORIGIN + `/api/projects/${projectId}/assets`, { method: 'POST', headers: { Origin: ORIGIN }, body: form });
  const text = await sent.text();
  if (!sent.ok) throw new Error(`asset upload ${name} -> HTTP ${sent.status}: ${text.slice(0, 500)}`);
  const data = JSON.parse(text);
  if (data.job) {
    const { job, result } = await waitJob(projectId, data.job.id, { label: 'upload ' + name });
    return result?.asset ?? result ?? job.result?.asset ?? job.result ?? job;
  }
  return data.asset ?? data;
}
