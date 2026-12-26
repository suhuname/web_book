#!/usr/bin/env node
// xl-verify-evolve：通用工作单结构校验（按 _shared/workorder.schema.json 的 JSON Schema 子集，无依赖）
// 用法: node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/<id>.json
// 也可被其它脚本 import：validateSchema(value, schema) / validateWorkorder(wo, schema)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../..');
const SCHEMA_PATH = path.join(ROOT, '.dsh', 'skills', '_shared', 'workorder.schema.json');

function typeOk(v, t) {
  if (t === 'integer') return typeof v === 'number' && Number.isInteger(v);
  if (t === 'number') return typeof v === 'number' && Number.isFinite(v);
  if (t === 'array') return Array.isArray(v);
  if (t === 'object') return v !== null && typeof v === 'object' && !Array.isArray(v);
  if (t === 'null') return v === null;
  return typeof v === t;
}

export function validateSchema(value, schema, at = '$') {
  const errors = [];
  if (!schema || typeof schema !== 'object') return errors;
  if (Object.prototype.hasOwnProperty.call(schema, 'const') && value !== schema.const) {
    errors.push(`${at}: 应为 ${JSON.stringify(schema.const)}，实际 ${JSON.stringify(value)}`);
    return errors;
  }
  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${at}: ${JSON.stringify(value)} 不在枚举 [${schema.enum.join(', ')}]`);
    return errors;
  }
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeOk(value, t))) {
      errors.push(`${at}: 类型应为 ${types.join('|')}`);
      return errors;
    }
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${at}: ${value} < minimum ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${at}: ${value} > maximum ${schema.maximum}`);
    if (schema.exclusiveMinimum !== undefined && value <= schema.exclusiveMinimum) errors.push(`${at}: ${value} <= exclusiveMinimum ${schema.exclusiveMinimum}`);
    if (schema.exclusiveMaximum !== undefined && value >= schema.exclusiveMaximum) errors.push(`${at}: ${value} >= exclusiveMaximum ${schema.exclusiveMaximum}`);
  }
  if (typeof value === 'string' && schema.pattern && !(new RegExp(schema.pattern).test(value))) {
    errors.push(`${at}: 不匹配 ${schema.pattern}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${at}: 数组长度 ${value.length} < minItems ${schema.minItems}`);
    if (schema.items) value.forEach((v, i) => errors.push(...validateSchema(v, schema.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const k of schema.required || []) if (!(k in value)) errors.push(`${at}: 缺必填字段 ${k}`);
    for (const [k, sub] of Object.entries(schema.properties || {})) {
      if (k in value) errors.push(...validateSchema(value[k], sub, `${at}.${k}`));
    }
    if (schema.additionalProperties === false) {
      for (const k of Object.keys(value)) if (!(schema.properties || {})[k]) errors.push(`${at}: 不允许的字段 ${k}`);
    }
  }
  return errors;
}

export function validateWorkorder(wo, schema) {
  const errors = validateSchema(wo, schema, '$');
  // 协议不变量（schema 表达不了）：route 非空时 next 必须是 [route[0]]
  if (Array.isArray(wo.route) && wo.route.length) {
    if (!Array.isArray(wo.next) || wo.next.length !== 1 || wo.next[0] !== wo.route[0]) {
      errors.push(`$.next: route 非空时必须等于 [route[0]]（route=${JSON.stringify(wo.route)} next=${JSON.stringify(wo.next)}）`);
    }
    if (!wo.route.every((x) => typeof x === 'string' && /^xl-[a-z0-9-]+$/.test(x))) errors.push('$.route: 只能放 xl-* 技能名');
  }
  if (Array.isArray(wo.route) && wo.route.length === 0 && Array.isArray(wo.next) && wo.next.length) {
    errors.push('$.next: route 为空时应为 []');
  }
  return errors;
}

function main() {
  const arg = process.argv[2];
  if (!arg) { console.error('用法: node validate-workorder.mjs <workorder>'); process.exit(2); }
  const p = path.isAbsolute(arg) ? arg : path.join(ROOT, arg);
  if (!fs.existsSync(p)) { console.error('缺工作单: ' + arg); process.exit(2); }
  let wo, schema;
  try { wo = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { console.error('工作单不是合法 JSON: ' + e.message); process.exit(2); }
  try { schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8')); }
  catch (e) { console.error('schema 不是合法 JSON: ' + e.message); process.exit(2); }
  const errors = validateWorkorder(wo, schema);
  console.log(`== validate-workorder: ${wo.id || arg} ==`);
  for (const e of errors) console.log('  ✘ ' + e);
  console.log(errors.length ? `\n结论：未通过（${errors.length} 项）` : '\n结论：通过（schema + route/next 不变量）');
  process.exit(errors.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
