#!/usr/bin/env node
// Refresh src/data/plans.json from the backend's public plans list.
//   node scripts/sync-plans.mjs          (or: npm run sync:plans)
// Env: PLANS_URL overrides the endpoint.
// Exit codes: 0 = done (file updated or already current, or endpoint not reachable: file kept as it is),
//             1 = the endpoint answered but the data is invalid (file kept, so a bad save never reaches the site).
// When run in GitHub Actions it writes changed=true|false to $GITHUB_OUTPUT.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const URL_ = process.env.PLANS_URL || 'https://loginapi.msgcrm.in/api/public/plans';
const FILE = fileURLToPath(new URL('../src/data/plans.json', import.meta.url));
const LIMITS = ['numbers', 'messages_per_month', 'contacts', 'storage_mb', 'team_members', 'campaigns_per_month', 'chatbot_flows', 'api_calls_per_month', 'ai_tokens_per_month'];
const FEATURES = ['developer_api', 'webhooks', 'chatbot', 'flow_builder', 'ai_features', 'group_tools', 'white_label', 'crm_pipeline'];

const out = (changed) => { if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`); };
const warn = (m) => console.log(process.env.GITHUB_ACTIONS ? `::warning::${m}` : `Warning: ${m}`);
const fail = (m) => { console.error(process.env.GITHUB_ACTIONS ? `::error::${m}` : `Error: ${m}`); out(false); process.exit(1); };

let body;
try {
  const res = await fetch(URL_, { headers: { accept: 'application/json', 'user-agent': 'msgcrm-landing-plans-sync' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) { warn(`${URL_} answered HTTP ${res.status}. Keeping the current plans.json.`); out(false); process.exit(0); }
  body = await res.json();
} catch (e) {
  warn(`Could not read ${URL_} (${e.message}). Keeping the current plans.json.`); out(false); process.exit(0);
}

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
const list = Array.isArray(body) ? body : body?.plans;
if (!Array.isArray(list) || list.length === 0) fail('Response has no "plans" array, or it is empty.');

const plans = list.map((p, i) => {
  const where = `plans[${i}] (${p?.name ?? 'no name'})`;
  if (!p || typeof p.name !== 'string' || !p.name.trim()) fail(`${where}: "name" is missing.`);
  const slug = String(p.slug || p.name).toLowerCase().replace(/\s+plan$/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const monthly = num(p.price_monthly);
  const yearly = num(p.price_yearly);
  if (!(monthly > 0)) fail(`${where}: "price_monthly" must be a number above 0.`);
  if (yearly !== null && !(yearly > 0)) fail(`${where}: "price_yearly" must be a number above 0, or null.`);
  const limits = {};
  for (const k of LIMITS) {
    const v = num(p.limits?.[k]);
    if (v !== null && !(v >= 0)) fail(`${where}: limits.${k} must be a number or null.`);
    limits[k] = v;
  }
  const features = {};
  for (const k of FEATURES) features[k] = !!p.features?.[k];
  return { slug, name: p.name.trim(), price_monthly: monthly, price_yearly: yearly, sort: num(p.sort) ?? i + 1, limits, features };
});

const next = JSON.stringify({ plans }, null, 2) + '\n';
let prev = '';
try { prev = readFileSync(FILE, 'utf8'); } catch {}
if (prev === next) { console.log('plans.json is already up to date.'); out(false); process.exit(0); }
writeFileSync(FILE, next);
console.log(`plans.json updated: ${plans.map((p) => `${p.name} ₹${p.price_monthly}/mo${p.price_yearly ? ` ₹${p.price_yearly}/yr` : ''}`).join(', ')}`);
out(true);
