#!/usr/bin/env node
// checks a jmeter .jtl against the limits in jmeter/thresholds.json, exits 1 if any are broken
// usage: node scripts/check-thresholds.mjs <results.jtl> [ci|public]
// SLA_MODE=report just prints (used for stress/spike)
import { readFileSync, appendFileSync } from 'node:fs';

const [jtlPath, profileName = 'ci'] = process.argv.slice(2);
if (!jtlPath) {
  console.error('Usage: node scripts/check-thresholds.mjs <results.jtl> [profile]');
  process.exit(2);
}

const config = JSON.parse(readFileSync(new URL('../jmeter/thresholds.json', import.meta.url), 'utf8'));
const profile = config.profiles[profileName];
if (!profile) {
  console.error(`Unknown profile "${profileName}". Available: ${Object.keys(config.profiles).join(', ')}`);
  process.exit(2);
}

// jmeter wraps fields with commas in quotes
function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const lines = readFileSync(jtlPath, 'utf8').split(/\r?\n/).filter(Boolean);
const header = parseCsvLine(lines.shift());
const col = (name) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`Column "${name}" missing from ${jtlPath}`);
  return i;
};
const [iLabel, iElapsed, iSuccess, iTime] = ['label', 'elapsed', 'success', 'timeStamp'].map(col);

const byLabel = new Map();
let firstTs = Infinity;
let lastTs = 0;
for (const line of lines) {
  const f = parseCsvLine(line);
  const label = f[iLabel];
  if (!byLabel.has(label)) byLabel.set(label, { times: [], errors: 0 });
  const s = byLabel.get(label);
  s.times.push(Number(f[iElapsed]));
  if (f[iSuccess] !== 'true') s.errors++;
  firstTs = Math.min(firstTs, Number(f[iTime]));
  lastTs = Math.max(lastTs, Number(f[iTime]));
}

if (byLabel.size === 0) {
  console.error('No samples found - did the test run?');
  process.exit(1);
}

const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
const durationSec = Math.max(1, (lastTs - firstTs) / 1000);

const rows = [];
const failures = [];
for (const [label, s] of [...byLabel].sort()) {
  const sorted = [...s.times].sort((a, b) => a - b);
  const stats = {
    label,
    samples: sorted.length,
    avg: Math.round(sorted.reduce((a, b) => a + b, 0) / sorted.length),
    p95: pct(sorted, 95),
    p99: pct(sorted, 99),
    errorRatePct: +((s.errors / sorted.length) * 100).toFixed(2),
    tps: +(sorted.length / durationSec).toFixed(2),
  };
  const limits = { ...profile.default, ...(profile.labels[label] ?? {}) };
  const breaches = [];
  if (stats.p95 > limits.p95Ms) breaches.push(`p95 ${stats.p95}ms > ${limits.p95Ms}ms`);
  if (stats.p99 > limits.p99Ms) breaches.push(`p99 ${stats.p99}ms > ${limits.p99Ms}ms`);
  if (stats.errorRatePct > limits.errorRatePct) breaches.push(`errors ${stats.errorRatePct}% > ${limits.errorRatePct}%`);
  if (breaches.length) failures.push(`${label}: ${breaches.join(', ')}`);
  rows.push({ ...stats, limits, ok: breaches.length === 0 });
}

const table = [
  `### JMeter SLA check (profile: \`${profileName}\`)`,
  '',
  '| Endpoint | Samples | Avg ms | p95 ms (limit) | p99 ms (limit) | Errors % (limit) | TPS | Result |',
  '|---|---:|---:|---:|---:|---:|---:|:---:|',
  ...rows.map(
    (r) =>
      `| ${r.label} | ${r.samples} | ${r.avg} | ${r.p95} (${r.limits.p95Ms}) | ${r.p99} (${r.limits.p99Ms}) | ${r.errorRatePct} (${r.limits.errorRatePct}) | ${r.tps} | ${r.ok ? '✅' : '❌'} |`,
  ),
  '',
  failures.length ? `**${failures.length} SLA breach(es)**` : '**All SLAs met**',
].join('\n');

console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table + '\n');

if (failures.length) {
  console.error('\nSLA breaches:\n - ' + failures.join('\n - '));
  if (process.env.SLA_MODE === 'report') {
    console.error('(SLA_MODE=report: not failing the build)');
  } else {
    process.exit(1);
  }
}
