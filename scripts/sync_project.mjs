#!/usr/bin/env node
/**
 * One-click zero-dependency CLI to upsert/update projects in `src/data/site_data.json`
 * and `src/data/deep_dossiers.json`, run strict schema & privacy/redaction checks,
 * and optionally commit & push to GitHub Pages (`origin master`).
 *
 * Uses only Node.js built-in modules (`node:fs`, `node:path`, `node:url`, `node:child_process`).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SITE_DATA_PATH = path.join(ROOT_DIR, 'src', 'data', 'site_data.json');
const MIRROR_SITE_DATA_PATH = path.join(ROOT_DIR, 'data', 'site_data.json');
const DOSSIERS_PATH = path.join(ROOT_DIR, 'src', 'data', 'deep_dossiers.json');

const ACCOUNT_SSH_COMMAND =
  'ssh -i D:/Orca-main/.ssh/github_754717731_account -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new';

const VALID_STATUSES = new Set([
  'active',
  'paused',
  'milestone',
  'completed',
  'archived',
]);

const STATUS_TEXT_MAP = {
  active: '进行中',
  paused: '搁置待拾起',
  milestone: '阶段里程碑',
  completed: '已完成',
  archived: '历史归档',
};

const VALID_VISIBILITIES = new Set(['public', 'private']);

const GITHUB_REPO_URL_RE =
  /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/tree\/[A-Za-z0-9_./-]+)?\/?$/;

const SENSITIVE_PATTERNS = [
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'API Secret Key (sk-)', regex: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: 'Credential Assignment',
    regex: /\b(password|passwd|secret_key|api_key|access_token)\s*[:=]\s*["']?[^\s"']{4,}/i,
  },
  {
    name: 'Student ID / Personal ID',
    regex: /(学号\s*[:：]?\s*\d{6,}|身份证\s*[:：]?\s*\d{15,18}|\b(?:20\d{2})\d{6,8}\b)/,
  },
  {
    name: 'Freelance / Xianyu Leak',
    regex: /(闲鱼|外包接单|商业外包|代写|接单报价|闲鱼单)/,
  },
  {
    name: 'Local Windows Drive Path',
    regex: /\b[A-Z]:[\\/][^\s"']+/,
  },
];

function printHelp() {
  console.log(`
Personal Website One-Click Project Sync CLI (zero dependencies)
===============================================================

Usage:
  1) Upsert / merge from a JSON patch file (supports site_data + deep_dossiers):
     node scripts/sync_project.mjs --upsert-file <patch.json> [--dry-run] [--push]

  2) Quick CLI incremental update (or create with --title/--subtitle/--category):
     node scripts/sync_project.mjs \\
       --id <project-id> \\
       --progress <0-100> \\
       --status <active|paused|milestone|completed|archived> \\
       --repo <https://github.com/754717731/repo-slug> \\
       [--visibility <public|private>] \\
       [--next "<卡点或下一步>"] \\
       [--add-milestone "<已完成里程碑>"] \\
       [--set-current-milestone "<当前里程碑>"] \\
       [--title "<项目标题>"] [--subtitle "<副标题>"] [--category <category-id>] \\
       [--dry-run] [--push]

Options:
  --upsert-file <path>          JSON file containing a project patch, { project, deepDossier },
                                or batch { projects: [...], dossiers: {...} }
  --id <slug>                   Target project ID (kebab-case)
  --title <text>                Project title (required when creating a brand-new project)
  --title-en <text>             Optional English title
  --subtitle <text>             Short project subtitle
  --category <id>               Category ID (ai-research | vision-remote-sensing | agent-infra | fullstack-hardware)
  --summary <text>              Short project summary
  --progress <0-100>            Completion percentage (integer 0..100)
  --status <status>             active | paused | milestone | completed | archived
  --repo <https://github.com/..> Required valid GitHub repository URL (https://github.com/<owner>/<repo>)
  --visibility <public|private> Repository visibility (defaults to existing or "private")
  --next <text>                 Update nextStepOrBlocker
  --add-milestone <text>        Append (or mark done) a completed milestone
  --set-current-milestone <txt> Mark/append the current active milestone
  --dry-run                     Validate and preview changes without writing files or pushing
  --push                        Git add src/data/, commit, and push origin master via account SSH key
  -h, --help                    Show this help message

Enforced Safety Gates:
  * Auto-updates profile.snapshotDate, generatedAt, and project.updatedAt (YYYY-MM-DD)
  * Rejects empty or malformed repoUrl (must match https://github.com/<owner>/<repo>)
  * Blocks secrets (sk-, ghp_, private keys, passwords), student IDs, local drive paths, and freelance/Xianyu keywords
`);
}

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseArgs(argv) {
  const opts = {
    addMilestones: [],
    dryRun: false,
    push: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
      continue;
    }
    if (arg === '--dry-run') {
      opts.dryRun = true;
      continue;
    }
    if (arg === '--push') {
      opts.push = true;
      continue;
    }

    const nextVal = argv[i + 1];
    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected positional argument: "${arg}". Use --help for usage.`);
    }
    if (nextVal === undefined || nextVal.startsWith('--')) {
      throw new Error(`Option "${arg}" requires a value.`);
    }

    switch (arg) {
      case '--upsert-file':
        opts.upsertFile = nextVal;
        break;
      case '--id':
        opts.id = nextVal.trim();
        break;
      case '--title':
        opts.title = nextVal;
        break;
      case '--title-en':
        opts.titleEn = nextVal;
        break;
      case '--subtitle':
        opts.subtitle = nextVal;
        break;
      case '--category':
        opts.category = nextVal.trim();
        break;
      case '--summary':
        opts.summary = nextVal;
        break;
      case '--progress':
        opts.progress = Number(nextVal);
        break;
      case '--status':
        opts.status = nextVal.trim();
        break;
      case '--repo':
        opts.repo = nextVal.trim();
        break;
      case '--visibility':
        opts.visibility = nextVal.trim().toLowerCase();
        break;
      case '--next':
        opts.next = nextVal;
        break;
      case '--add-milestone':
        opts.addMilestones.push(nextVal);
        break;
      case '--set-current-milestone':
        opts.currentMilestone = nextVal;
        break;
      default:
        throw new Error(`Unknown option "${arg}". Run with --help to see valid flags.`);
    }
    i += 1;
  }

  return opts;
}

function scanPrivacy(text, label) {
  const violations = [];
  for (const rule of SENSITIVE_PATTERNS) {
    const match = text.match(rule.regex);
    if (match) {
      violations.push(
        `[${label}] Privacy/secret violation (${rule.name}): matched "${match[0]}"`
      );
    }
  }
  return violations;
}

function loadJsonFile(filePath, fallbackValue) {
  if (!fs.existsSync(filePath)) {
    if (fallbackValue !== undefined) return fallbackValue;
    throw new Error(`Required file not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function ensureDossierRoot(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { _flat: true, map: {} };
  }
  if (raw.dossiers && typeof raw.dossiers === 'object' && !Array.isArray(raw.dossiers)) {
    return { _flat: false, root: raw, map: raw.dossiers };
  }
  // Preserve flat top-level keyed dossier map (e.g. { "wsp-brain-map": { ... }, ... })
  return { _flat: true, root: raw, map: raw };
}

function serializeDossierDoc(dossierDoc) {
  return `${JSON.stringify(dossierDoc._flat ? dossierDoc.map : dossierDoc.root, null, 2)}\n`;
}

function deepMergeObject(base, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return patch;
  }
  const result = { ...(base && typeof base === 'object' ? base : {}) };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    if (v && typeof v === 'object' && !Array.isArray(v) && result[k] && typeof result[k] === 'object' && !Array.isArray(result[k])) {
      result[k] = deepMergeObject(result[k], v);
    } else {
      result[k] = v;
    }
  }
  return result;
}

function validateTargetProject(project, validCategories) {
  const errors = [];
  const prefix = `project(${project.id ?? 'unknown'})`;

  if (!project.id || !/^[a-z0-9][a-z0-9-_]{1,63}$/.test(project.id)) {
    errors.push(`${prefix}: invalid or missing id (use lowercase kebab-case)`);
  }
  if (!project.title || !String(project.title).trim()) {
    errors.push(`${prefix}: missing title`);
  }
  if (!project.subtitle || !String(project.subtitle).trim()) {
    errors.push(`${prefix}: missing subtitle`);
  }
  if (!validCategories.has(project.category)) {
    errors.push(
      `${prefix}: invalid category "${project.category}". Valid: ${[...validCategories].join(', ')}`
    );
  }
  if (!VALID_STATUSES.has(project.status)) {
    errors.push(
      `${prefix}: invalid status "${project.status}". Valid: ${[...VALID_STATUSES].join(', ')}`
    );
  }
  if (
    typeof project.progress !== 'number' ||
    Number.isNaN(project.progress) ||
    project.progress < 0 ||
    project.progress > 100
  ) {
    errors.push(`${prefix}: progress must be a number between 0 and 100`);
  }
  if (!project.repoUrl || !GITHUB_REPO_URL_RE.test(project.repoUrl)) {
    errors.push(
      `${prefix}: repoUrl is required and must be a valid GitHub URL (https://github.com/<owner>/<repo>), got "${project.repoUrl ?? ''}"`
    );
  }
  if (!VALID_VISIBILITIES.has(project.repoVisibility)) {
    errors.push(
      `${prefix}: repoVisibility must be "public" or "private", got "${project.repoVisibility ?? ''}"`
    );
  }
  if (!project.nextStepOrBlocker || !String(project.nextStepOrBlocker).trim()) {
    errors.push(`${prefix}: missing nextStepOrBlocker`);
  }

  return errors;
}

function upsertSingleProject(siteData, dossierDoc, patch, today) {
  const { deepDossier, ...projectPatch } = patch;
  if (!projectPatch.id) {
    throw new Error('Upsert payload is missing required "id" field.');
  }

  const existingIdx = siteData.projects.findIndex((p) => p.id === projectPatch.id);
  const existing = existingIdx >= 0 ? siteData.projects[existingIdx] : null;

  const baseRecord = existing ?? {
    id: projectPatch.id,
    title: '',
    titleEn: projectPatch.title ?? '',
    subtitle: '',
    category: 'ai-research',
    status: 'active',
    statusText: STATUS_TEXT_MAP.active,
    progress: 0,
    updatedAt: today,
    featured: false,
    accent: 'blue',
    priority: 75,
    summary: projectPatch.subtitle ?? '',
    highlights: [],
    metrics: [],
    techStack: [],
    milestones: [],
    nextStepOrBlocker: '',
    repoUrl: null,
    repoVisibility: 'private',
    suggestedRepoUrl: null,
  };

  const merged = {
    ...baseRecord,
    ...projectPatch,
    updatedAt: projectPatch.updatedAt ?? today,
  };

  if (merged.status && STATUS_TEXT_MAP[merged.status]) {
    merged.statusText = STATUS_TEXT_MAP[merged.status];
  }
  if (typeof merged.progress === 'number' && !Number.isNaN(merged.progress)) {
    merged.progress = Math.max(0, Math.min(100, Math.round(merged.progress)));
  }
  if (merged.repoUrl && (!merged.repoVisibility || merged.repoVisibility === 'local-ready')) {
    merged.repoVisibility = 'private';
  }
  if (merged.repoUrl) {
    merged.suggestedRepoUrl = null;
  }

  if (existingIdx >= 0) {
    siteData.projects[existingIdx] = merged;
  } else {
    siteData.projects.unshift(merged);
  }

  if (deepDossier && typeof deepDossier === 'object') {
    const existingDossier = dossierDoc.map[merged.id] ?? {};
    dossierDoc.map[merged.id] = deepMergeObject(existingDossier, deepDossier);
  }

  return { id: merged.id, created: existingIdx < 0, project: merged };
}

function applyCliPatch(siteData, dossierDoc, opts, today) {
  if (!opts.id) {
    throw new Error('Missing --id <project-id> (or pass --upsert-file <patch.json>).');
  }

  const existing = siteData.projects.find((p) => p.id === opts.id);
  const patch = { id: opts.id };

  if (opts.title !== undefined) patch.title = opts.title;
  if (opts.titleEn !== undefined) patch.titleEn = opts.titleEn;
  if (opts.subtitle !== undefined) patch.subtitle = opts.subtitle;
  if (opts.category !== undefined) patch.category = opts.category;
  if (opts.summary !== undefined) patch.summary = opts.summary;
  if (opts.progress !== undefined) patch.progress = opts.progress;
  if (opts.status !== undefined) patch.status = opts.status;
  if (opts.repo !== undefined) patch.repoUrl = opts.repo;
  if (opts.visibility !== undefined) patch.repoVisibility = opts.visibility;
  if (opts.next !== undefined) patch.nextStepOrBlocker = opts.next;

  // Milestone updates
  if (opts.addMilestones.length > 0 || opts.currentMilestone) {
    const milestones = Array.isArray(existing?.milestones)
      ? existing.milestones.map((m) => ({ ...m }))
      : [];

    for (const msTitle of opts.addMilestones) {
      const idx = milestones.findIndex((m) => m.title === msTitle);
      if (idx >= 0) {
        milestones[idx] = { ...milestones[idx], done: true, current: false, date: today };
      } else {
        milestones.push({ title: msTitle, done: true, date: today });
      }
    }

    if (opts.currentMilestone) {
      for (const m of milestones) {
        if (m.current) m.current = false;
      }
      const idx = milestones.findIndex((m) => m.title === opts.currentMilestone);
      if (idx >= 0) {
        milestones[idx] = { ...milestones[idx], done: false, current: true };
      } else {
        milestones.push({
          title: opts.currentMilestone,
          done: false,
          current: true,
        });
      }
    }

    patch.milestones = milestones;
  }

  return [upsertSingleProject(siteData, dossierDoc, patch, today)];
}

function applyUpsertFile(siteData, dossierDoc, filePath, today) {
  const absPath = path.resolve(process.cwd(), filePath);
  const payload = loadJsonFile(absPath);
  const touched = [];

  if (Array.isArray(payload.projects)) {
    for (const proj of payload.projects) {
      touched.push(upsertSingleProject(siteData, dossierDoc, proj, today));
    }
    if (payload.dossiers && typeof payload.dossiers === 'object') {
      for (const [id, dossier] of Object.entries(payload.dossiers)) {
        const prev = dossierDoc.map[id] ?? {};
        dossierDoc.map[id] = deepMergeObject(prev, dossier);
      }
    }
  } else if (payload.project && typeof payload.project === 'object') {
    touched.push(
      upsertSingleProject(
        siteData,
        dossierDoc,
        { ...payload.project, deepDossier: payload.deepDossier ?? payload.project.deepDossier },
        today
      )
    );
  } else if (payload.id) {
    touched.push(upsertSingleProject(siteData, dossierDoc, payload, today));
  } else {
    throw new Error(
      'Unsupported patch JSON structure. Expected { id, ... }, { project, deepDossier }, or { projects: [...] }.'
    );
  }

  return touched;
}

function runGitPush(touchedIds) {
  const label = touchedIds.length === 1 ? touchedIds[0] : `${touchedIds.length}-projects`;
  const commitMsg = `chore(sync): update project ${label} progress`;

  const filesToStage = ['src/data/'];
  if (fs.existsSync(MIRROR_SITE_DATA_PATH)) {
    filesToStage.push('data/site_data.json');
  }

  console.log(`\n[GIT] Staging ${filesToStage.join(', ')}...`);
  execFileSync('git', ['add', ...filesToStage], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });

  const statusOut = execFileSync('git', ['status', '--porcelain', ...filesToStage], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  }).trim();

  if (!statusOut) {
    console.log('[GIT] No staged changes detected in data files; skipping commit & push.');
    return;
  }

  console.log(`[GIT] Committing: "${commitMsg}"`);
  execFileSync('git', ['commit', '-m', commitMsg], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });

  console.log('[GIT] Pushing to origin master via @754717731 account SSH key...');
  execFileSync('git', ['push', 'origin', 'master'], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env: {
      ...process.env,
      GIT_SSH_COMMAND: ACCOUNT_SSH_COMMAND,
    },
  });
  console.log('[GIT] Push succeeded. GitHub Pages deployment triggered.');
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }

  if (opts.help || process.argv.slice(2).length === 0) {
    printHelp();
    process.exit(0);
  }

  const today = getTodayIsoDate();
  const siteData = loadJsonFile(SITE_DATA_PATH);
  const dossierDoc = ensureDossierRoot(loadJsonFile(DOSSIERS_PATH, {}));
  const validCategories = new Set((siteData.categories ?? []).map((c) => c.id));

  let touched = [];
  try {
    if (opts.upsertFile) {
      touched = applyUpsertFile(siteData, dossierDoc, opts.upsertFile, today);
    } else {
      touched = applyCliPatch(siteData, dossierDoc, opts, today);
    }
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }

  // Auto-update snapshot dates
  siteData.generatedAt = today;
  if (siteData.profile && typeof siteData.profile === 'object') {
    siteData.profile.snapshotDate = today;
  }

  // Strict schema validation on every touched project
  const errors = [];
  for (const item of touched) {
    errors.push(...validateTargetProject(item.project, validCategories));
  }

  // Duplicate ID guard across entire dataset
  const seenIds = new Set();
  for (const p of siteData.projects ?? []) {
    if (seenIds.has(p.id)) {
      errors.push(`Duplicate project id detected: "${p.id}"`);
    }
    seenIds.add(p.id);
  }

  // Serialize & run mandatory privacy/redaction scan on BOTH data files
  const nextSiteJson = `${JSON.stringify(siteData, null, 2)}\n`;
  const nextDossierJson = serializeDossierDoc(dossierDoc);

  errors.push(...scanPrivacy(nextSiteJson, 'src/data/site_data.json'));
  errors.push(...scanPrivacy(nextDossierJson, 'src/data/deep_dossiers.json'));

  if (errors.length > 0) {
    console.error('\n[FAIL] Sync aborted due to validation / privacy gate errors:');
    for (const e of errors) {
      console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  if (opts.dryRun) {
    console.log('\n[DRY-RUN OK] All schema & privacy gates passed. Summary of pending changes:');
    for (const item of touched) {
      console.log(
        `  * ${item.created ? 'CREATE' : 'UPDATE'} ${item.id} | status=${item.project.status} | progress=${item.project.progress}% | repo=${item.project.repoUrl} (${item.project.repoVisibility})`
      );
    }
    console.log(`  * snapshotDate=${today}\n`);
    process.exit(0);
  }

  fs.writeFileSync(SITE_DATA_PATH, nextSiteJson, 'utf8');
  if (fs.existsSync(MIRROR_SITE_DATA_PATH)) {
    fs.writeFileSync(MIRROR_SITE_DATA_PATH, nextSiteJson, 'utf8');
  }
  fs.writeFileSync(DOSSIERS_PATH, nextDossierJson, 'utf8');

  console.log('\n[OK] Portfolio data synchronized successfully:');
  for (const item of touched) {
    console.log(
      `  * ${item.created ? 'CREATED' : 'UPDATED'} ${item.id} -> ${item.project.progress}% (${item.project.status}) | ${item.project.repoUrl} [${item.project.repoVisibility}]`
    );
  }
  console.log(`  * profile.snapshotDate & generatedAt -> ${today}`);

  if (opts.push) {
    runGitPush(touched.map((t) => t.id));
  }
}

main();
