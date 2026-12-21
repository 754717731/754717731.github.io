#!/usr/bin/env node
/**
 * Lightweight CLI for inspecting, auditing, and validating `src/data/site_data.json`.
 *
 * Usage:
 *   node scripts/manage_projects.mjs stats      # Show portfolio breakdown & progress summary
 *   node scripts/manage_projects.mjs paused     # List paused projects with blockers & resume points
 *   node scripts/manage_projects.mjs validate   # Validate JSON schema & run privacy/secret audit
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'src', 'data', 'site_data.json');

const VALID_STATUSES = new Set([
  'active',
  'milestone',
  'completed',
  'paused',
  'archived',
]);

const SENSITIVE_PATTERNS = [
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'OpenAI/Anthropic Key', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Password Assignment', regex: /\b(password|passwd|secret_key)\s*[:=]\s*["']?[^\s"']{4,}/i },
  { name: 'Freelance/Xianyu Leak', regex: /(闲鱼|外包接单|代写|接单报价)/ },
  { name: 'Local Drive Path', regex: /\b[A-Z]:[\\/][^\s"']+/ },
];

function loadJson() {
  if (!fs.existsSync(DATA_PATH)) {
    console.error(`[ERROR] Data file not found: ${DATA_PATH}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return { raw, data: JSON.parse(raw) };
}

function cmdStats(data) {
  const projects = data.projects ?? [];
  const categories = new Map((data.categories ?? []).map((c) => [c.id, c.name]));

  const statusCounts = {
    active: 0,
    milestone: 0,
    completed: 0,
    paused: 0,
    archived: 0,
  };
  const catCounts = new Map();
  let publicRepos = 0;
  let localReady = 0;
  let progressSum = 0;

  for (const p of projects) {
    statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1;
    catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
    if (p.repoUrl) publicRepos += 1;
    else localReady += 1;
    progressSum += Number(p.progress ?? 0);
  }

  const avgProgress = projects.length ? Math.round(progressSum / projects.length) : 0;

  console.log('\n======================================================');
  console.log(`  ${data.profile?.displayName ?? 'Portfolio'} — Project Progress Summary`);
  console.log(`  Snapshot: ${data.generatedAt ?? 'N/A'} | Total: ${projects.length} projects | Avg: ${avgProgress}%`);
  console.log('======================================================\n');

  console.log('Status Breakdown:');
  console.log(`  - active (进行中)          : ${statusCounts.active}`);
  console.log(`  - paused (搁置待拾起)       : ${statusCounts.paused}`);
  console.log(`  - milestone (阶段里程碑)    : ${statusCounts.milestone}`);
  console.log(`  - completed (已完成)       : ${statusCounts.completed}`);
  console.log(`  - archived (历史归档)      : ${statusCounts.archived}`);
  console.log(`  - Public GitHub Repos      : ${publicRepos} (Local Git Ready: ${localReady})\n`);

  console.log('Domain Breakdown:');
  for (const [id, count] of catCounts.entries()) {
    console.log(`  - ${categories.get(id) ?? id} (${id}): ${count}`);
  }

  console.log('\nFlagship Projects (Featured in Bento):');
  for (const p of projects.filter((item) => item.featured)) {
    console.log(`  * [${String(p.progress).padStart(3)}%] ${p.title} (${p.status}) — ${p.subtitle}`);
  }
  console.log('');
}

function cmdPaused(data) {
  const paused = (data.projects ?? [])
    .filter((p) => p.status === 'paused')
    .sort((a, b) => b.progress - a.progress);

  console.log(`\nPaused Projects Recovery Queue (${paused.length} items, sorted by closest to done):\n`);
  for (const p of paused) {
    const doneMs = (p.milestones ?? []).filter((m) => m.done).length;
    const totalMs = (p.milestones ?? []).length;
    const currentMs = (p.milestones ?? []).find((m) => m.current)?.title ?? '未标记';
    console.log(`  [${String(p.progress).padStart(3)}%] ${p.title}  (里程碑 ${doneMs}/${totalMs} · 当前节点: ${currentMs})`);
    console.log(`        卡点/下一步: ${p.nextStepOrBlocker}`);
    console.log(`        仓库状态: ${p.repoUrl ?? `本地就绪 → ${p.suggestedRepoUrl ?? '待命名'}`}\n`);
  }
}

function cmdValidate(raw, data) {
  const errors = [];
  const warnings = [];

  if (!data.profile?.displayName) errors.push('Missing profile.displayName');
  if (!Array.isArray(data.categories) || data.categories.length === 0) {
    errors.push('categories must be a non-empty array');
  }
  if (!Array.isArray(data.projects) || data.projects.length === 0) {
    errors.push('projects must be a non-empty array');
  }

  const categoryIds = new Set((data.categories ?? []).map((c) => c.id));
  const seenIds = new Set();

  for (const [idx, p] of (data.projects ?? []).entries()) {
    const prefix = `projects[${idx}] (${p.id ?? 'unknown'})`;
    if (!p.id) errors.push(`${prefix}: missing id`);
    else if (seenIds.has(p.id)) errors.push(`${prefix}: duplicate id`);
    seenIds.add(p.id);

    if (!p.title) errors.push(`${prefix}: missing title`);
    if (!p.subtitle) errors.push(`${prefix}: missing subtitle`);
    if (!categoryIds.has(p.category)) {
      errors.push(`${prefix}: unknown category "${p.category}"`);
    }
    if (!VALID_STATUSES.has(p.status)) {
      errors.push(`${prefix}: invalid status "${p.status}"`);
    }
    if (typeof p.progress !== 'number' || p.progress < 0 || p.progress > 100) {
      errors.push(`${prefix}: progress must be 0..100`);
    }
    if (!Array.isArray(p.milestones) || p.milestones.length === 0) {
      warnings.push(`${prefix}: no milestones defined`);
    }
    if (!p.nextStepOrBlocker) {
      warnings.push(`${prefix}: missing nextStepOrBlocker`);
    }
    if (p.repoUrl && !/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(p.repoUrl)) {
      errors.push(`${prefix}: invalid repoUrl "${p.repoUrl}"`);
    }
    if (
      p.suggestedRepoUrl &&
      !/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(p.suggestedRepoUrl)
    ) {
      errors.push(`${prefix}: invalid suggestedRepoUrl "${p.suggestedRepoUrl}"`);
    }
  }

  // Privacy & secret scan on raw JSON
  for (const rule of SENSITIVE_PATTERNS) {
    const match = raw.match(rule.regex);
    if (match) {
      errors.push(`Privacy/security violation [${rule.name}]: matched "${match[0]}"`);
    }
  }

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  [WARN] ${w}`);
  }

  if (errors.length > 0) {
    console.error('\nValidation FAILED:');
    for (const e of errors) console.error(`  [FAIL] ${e}`);
    process.exit(1);
  }

  console.log(
    `\n[OK] Validation passed: ${data.projects.length} projects, ${data.categories.length} categories, 0 schema errors, 0 privacy violations.\n`
  );
}

const command = process.argv[2] ?? 'stats';
const { raw, data } = loadJson();

switch (command) {
  case 'stats':
    cmdStats(data);
    break;
  case 'paused':
    cmdPaused(data);
    break;
  case 'validate':
    cmdValidate(raw, data);
    break;
  case 'all':
    cmdValidate(raw, data);
    cmdStats(data);
    cmdPaused(data);
    break;
  default:
    console.log('Usage: node scripts/manage_projects.mjs [stats|paused|validate|all]');
    process.exit(1);
}
