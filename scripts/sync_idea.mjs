#!/usr/bin/env node
/**
 * Zero-dependency dual-mode CLI for the Idea Incubation Vault (`src/data/ideas_data.json`)
 * and one-click promotion to formal projects (`site_data.json` + `deep_dossiers.json`).
 *
 * Sub-mode A — Upsert idea or append a new brainstorming round:
 *   node scripts/sync_idea.mjs --upsert-file <patch.json> [--append-round] [--dry-run] [--push]
 *
 * Sub-mode B — One-click promote an idea into a formal project + 6-module deep dossier:
 *   node scripts/sync_idea.mjs --promote <idea-id> --repo https://github.com/754717731/<repo-slug> [--project-id <id>] [--visibility private|public] [--dry-run] [--push]
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const IDEAS_PATH = path.join(ROOT_DIR, 'src', 'data', 'ideas_data.json');
const SITE_DATA_PATH = path.join(ROOT_DIR, 'src', 'data', 'site_data.json');
const MIRROR_SITE_DATA_PATH = path.join(ROOT_DIR, 'data', 'site_data.json');
const DOSSIERS_PATH = path.join(ROOT_DIR, 'src', 'data', 'deep_dossiers.json');
const REPO_MANIFEST_PATH = path.join(
  ROOT_DIR,
  'src',
  'data',
  'repo_links_manifest.json'
);

const ACCOUNT_SSH_COMMAND =
  'ssh -i D:/Orca-main/.ssh/github_754717731_account -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new';

const VALID_IDEA_CATEGORIES = new Set([
  'ai-research',
  'vision-remote-sensing',
  'agent-infra',
  'fullstack-hardware',
]);

const VALID_IDEA_STATUSES = new Set([
  'spark',
  'exploring',
  'ready',
  'promoted',
  'shelved',
]);

const VALID_VISIBILITIES = new Set(['public', 'private']);

const CATEGORY_ACCENT_MAP = {
  'ai-research': 'indigo',
  'vision-remote-sensing': 'emerald',
  'agent-infra': 'blue',
  'fullstack-hardware': 'purple',
};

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
    regex: /(闲鱼|外包接单|商业外包|代写|接单报价|闲鱼单|外包单)/,
  },
  {
    name: 'Local Drive Path',
    regex: /\b[A-Za-z]:[\\/][^\s"']*/,
  },
];

function printHelp() {
  console.log(`
Personal Website Idea Incubation & Formal Promotion CLI (zero dependencies)
===========================================================================

Usage:
  Mode A — Create or incrementally update an idea (supports appending discussion rounds):
    node scripts/sync_idea.mjs --upsert-file <patch.json> [--append-round] [--dry-run] [--push]

  Mode B — Promote an incubated idea into a formal project + full 6-module deep dossier:
    node scripts/sync_idea.mjs \\
      --promote <idea-id> \\
      --repo https://github.com/754717731/<repo-slug> \\
      [--project-id <id>] \\
      [--visibility private|public] \\
      [--dry-run] [--push]

Options:
  --upsert-file <path>          JSON file containing an IdeaItem, { idea, appendRound }, or { ideas: [...] }
  --append-round                Append incoming discussionRounds / newRound to existing discussionRounds
  --promote <idea-id>           Target idea ID in src/data/ideas_data.json to upgrade into a formal project
  --repo <https://github.com/..> Formal GitHub repository URL (defaults to @754717731/<targetRepoSlug> if omitted)
  --project-id <slug>           Override formal project ID (defaults to idea.promotion.targetProjectId)
  --visibility <private|public> Override formal repository visibility (defaults to idea.promotion.defaultVisibility)
  --dry-run                     Run full schema + privacy validation and preview mutations without writing disk
  --push                        Stage modified data files, commit, and push origin master via account SSH key
  -h, --help                    Show this help message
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
    appendRound: false,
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
    if (arg === '--append-round') {
      opts.appendRound = true;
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

    if (!arg.startsWith('--')) {
      throw new Error(`Unexpected positional argument: "${arg}". Use --help for usage.`);
    }
    const nextVal = argv[i + 1];
    if (nextVal === undefined || nextVal.startsWith('--')) {
      throw new Error(`Option "${arg}" requires a value.`);
    }

    switch (arg) {
      case '--upsert-file':
        opts.upsertFile = nextVal;
        break;
      case '--promote':
        opts.promote = nextVal.trim();
        break;
      case '--repo':
        opts.repo = nextVal.trim();
        break;
      case '--project-id':
        opts.projectId = nextVal.trim();
        break;
      case '--visibility':
        opts.visibility = nextVal.trim().toLowerCase();
        break;
      default:
        throw new Error(`Unknown option "${arg}". Run with --help to see valid flags.`);
    }
    i += 1;
  }

  return opts;
}

function loadJsonFile(filePath, fallbackValue) {
  if (!fs.existsSync(filePath)) {
    if (fallbackValue !== undefined) return fallbackValue;
    throw new Error(`Required file not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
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

function ensureDossierRoot(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { _flat: true, map: {} };
  }
  if (raw.dossiers && typeof raw.dossiers === 'object' && !Array.isArray(raw.dossiers)) {
    return { _flat: false, root: raw, map: raw.dossiers };
  }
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
    if (
      v &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      result[k] &&
      typeof result[k] === 'object' &&
      !Array.isArray(result[k])
    ) {
      result[k] = deepMergeObject(result[k], v);
    } else {
      result[k] = v;
    }
  }
  return result;
}

function validateIdeaRecord(idea, projectIds) {
  const errors = [];
  const prefix = `idea(${idea?.id ?? 'unknown'})`;

  if (!idea || typeof idea !== 'object') {
    return [`${prefix}: must be an object`];
  }

  if (!idea.id || !/^[a-z0-9][a-z0-9-_]{1,79}$/.test(idea.id)) {
    errors.push(`${prefix}: invalid or missing id (use lowercase kebab-case)`);
  }

  const requiredStrings = [
    'title',
    'subtitle',
    'summary',
    'discussedWith',
    'createdAt',
    'updatedAt',
    'sparkOrigin',
    'coreHypothesis',
  ];
  for (const field of requiredStrings) {
    if (typeof idea[field] !== 'string' || !idea[field].trim()) {
      errors.push(`${prefix}: missing or empty required field "${field}"`);
    }
  }

  if (idea.createdAt && !/^\d{4}-\d{2}-\d{2}$/.test(idea.createdAt)) {
    errors.push(`${prefix}: createdAt "${idea.createdAt}" must match YYYY-MM-DD`);
  }
  if (idea.updatedAt && !/^\d{4}-\d{2}-\d{2}$/.test(idea.updatedAt)) {
    errors.push(`${prefix}: updatedAt "${idea.updatedAt}" must match YYYY-MM-DD`);
  }

  if (!VALID_IDEA_CATEGORIES.has(idea.category)) {
    errors.push(
      `${prefix}: invalid category "${idea.category}". Valid: ${[...VALID_IDEA_CATEGORIES].join(', ')}`
    );
  }
  if (!VALID_IDEA_STATUSES.has(idea.status)) {
    errors.push(
      `${prefix}: invalid status "${idea.status}". Valid: ${[...VALID_IDEA_STATUSES].join(', ')}`
    );
  }
  if (
    typeof idea.maturity !== 'number' ||
    !Number.isInteger(idea.maturity) ||
    idea.maturity < 0 ||
    idea.maturity > 100
  ) {
    errors.push(`${prefix}: maturity must be an integer between 0 and 100`);
  }

  if (!Array.isArray(idea.tags) || idea.tags.length === 0) {
    errors.push(`${prefix}: tags must be a non-empty string array`);
  }
  if (!Array.isArray(idea.painPoints) || idea.painPoints.length === 0) {
    errors.push(`${prefix}: painPoints must be a non-empty string array`);
  }

  if (!Array.isArray(idea.discussionRounds) || idea.discussionRounds.length === 0) {
    errors.push(`${prefix}: discussionRounds must be a non-empty array`);
  } else {
    const seenRounds = new Set();
    for (const [idx, r] of idea.discussionRounds.entries()) {
      const rPrefix = `${prefix}.discussionRounds[${idx}]`;
      if (!Number.isInteger(r?.round) || r.round < 1) {
        errors.push(`${rPrefix}: round must be a positive integer`);
      } else if (seenRounds.has(r.round)) {
        errors.push(`${rPrefix}: duplicate round number ${r.round}`);
      }
      if (r?.round) seenRounds.add(r.round);
      if (typeof r?.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) {
        errors.push(`${rPrefix}: date must match YYYY-MM-DD`);
      }
      if (typeof r?.topic !== 'string' || !r.topic.trim()) {
        errors.push(`${rPrefix}: missing topic`);
      }
      if (!Array.isArray(r?.keyConclusions) || r.keyConclusions.length === 0) {
        errors.push(`${rPrefix}: keyConclusions must be a non-empty string array`);
      }
      if (!Array.isArray(r?.openQuestions)) {
        errors.push(`${rPrefix}: openQuestions must be an array`);
      }
    }
  }

  const plan = idea.proposedPlan;
  if (!plan || typeof plan !== 'object') {
    errors.push(`${prefix}: missing proposedPlan`);
  } else {
    if (!Array.isArray(plan.architectureModules) || plan.architectureModules.length === 0) {
      errors.push(`${prefix}.proposedPlan: architectureModules must be non-empty`);
    } else {
      for (const [idx, mod] of plan.architectureModules.entries()) {
        if (!mod?.name?.trim() || !mod?.role?.trim() || !mod?.keyMechanism?.trim()) {
          errors.push(
            `${prefix}.proposedPlan.architectureModules[${idx}]: requires name, role, and keyMechanism`
          );
        }
      }
    }
    if (!Array.isArray(plan.mvpFirstSteps) || plan.mvpFirstSteps.length === 0) {
      errors.push(`${prefix}.proposedPlan: mvpFirstSteps must be non-empty`);
    }
  }

  const feas = idea.feasibility;
  if (!feas || typeof feas !== 'object') {
    errors.push(`${prefix}: missing feasibility`);
  } else {
    if (!feas.scoreOrLevel?.trim()) {
      errors.push(`${prefix}.feasibility: missing scoreOrLevel`);
    }
    if (!Array.isArray(feas.hardChallenges) || feas.hardChallenges.length === 0) {
      errors.push(`${prefix}.feasibility: hardChallenges must be non-empty`);
    }
    if (!feas.computeAndHardwareNeeds?.trim()) {
      errors.push(`${prefix}.feasibility: missing computeAndHardwareNeeds`);
    }
  }

  const promo = idea.promotion;
  if (!promo || typeof promo !== 'object') {
    errors.push(`${prefix}: missing promotion`);
  } else {
    if (!promo.targetProjectId || !/^[a-z0-9][a-z0-9-_]{1,63}$/.test(promo.targetProjectId)) {
      errors.push(`${prefix}.promotion: invalid targetProjectId`);
    }
    if (
      typeof promo.targetWorkspaceDir !== 'string' ||
      !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(promo.targetWorkspaceDir)
    ) {
      errors.push(
        `${prefix}.promotion: targetWorkspaceDir must be a relative folder name without drive letters or slashes`
      );
    }
    if (
      typeof promo.targetRepoSlug !== 'string' ||
      !/^[A-Za-z0-9_.-]+$/.test(promo.targetRepoSlug)
    ) {
      errors.push(`${prefix}.promotion: invalid targetRepoSlug`);
    }
    if (!VALID_VISIBILITIES.has(promo.defaultVisibility)) {
      errors.push(`${prefix}.promotion: defaultVisibility must be "private" or "public"`);
    }
    if (!promo.initialMilestone?.trim()) {
      errors.push(`${prefix}.promotion: missing initialMilestone`);
    }
    if (promo.promotedProjectId !== null && typeof promo.promotedProjectId !== 'string') {
      errors.push(`${prefix}.promotion: promotedProjectId must be string or null`);
    }
    if (typeof promo.promotedProjectId === 'string' && !projectIds.has(promo.promotedProjectId)) {
      errors.push(
        `${prefix}.promotion: promotedProjectId "${promo.promotedProjectId}" does not exist in site_data.json`
      );
    }
    if (idea.status === 'promoted' && !promo.promotedProjectId) {
      errors.push(`${prefix}: status is "promoted" but promotedProjectId is null`);
    }
  }

  return errors;
}

function mergeDiscussionRounds(existingRounds, incomingRounds, shouldAppend, today) {
  const base = Array.isArray(existingRounds)
    ? existingRounds.map((r) => ({ ...r }))
    : [];

  if (!incomingRounds) {
    return base.sort((a, b) => a.round - b.round);
  }

  const incomingList = Array.isArray(incomingRounds)
    ? incomingRounds
    : [incomingRounds];

  if (!shouldAppend) {
    return incomingList
      .map((r, idx) => ({
        round: Number.isInteger(r.round) && r.round >= 1 ? r.round : idx + 1,
        date: r.date ?? today,
        topic: r.topic ?? '',
        keyConclusions: Array.isArray(r.keyConclusions) ? r.keyConclusions : [],
        openQuestions: Array.isArray(r.openQuestions) ? r.openQuestions : [],
      }))
      .sort((a, b) => a.round - b.round);
  }

  let maxRound = base.reduce((acc, r) => Math.max(acc, Number(r.round) || 0), 0);
  for (const r of incomingList) {
    const requestedRound =
      Number.isInteger(r.round) && r.round >= 1 ? r.round : null;
    const existingIdx =
      requestedRound !== null
        ? base.findIndex((item) => item.round === requestedRound)
        : -1;

    if (existingIdx >= 0 && requestedRound !== null) {
      // Update existing round in place if exact round number was targeted, unless --append-round passed without a distinct round
      maxRound = Math.max(maxRound, requestedRound);
      base[existingIdx] = {
        ...base[existingIdx],
        ...r,
        round: requestedRound,
        date: r.date ?? base[existingIdx].date ?? today,
        keyConclusions: Array.isArray(r.keyConclusions)
          ? r.keyConclusions
          : base[existingIdx].keyConclusions,
        openQuestions: Array.isArray(r.openQuestions)
          ? r.openQuestions
          : base[existingIdx].openQuestions,
      };
    } else {
      const nextRoundNumber = requestedRound ?? maxRound + 1;
      maxRound = Math.max(maxRound, nextRoundNumber);
      base.push({
        round: nextRoundNumber,
        date: r.date ?? today,
        topic: r.topic ?? '',
        keyConclusions: Array.isArray(r.keyConclusions) ? r.keyConclusions : [],
        openQuestions: Array.isArray(r.openQuestions) ? r.openQuestions : [],
      });
    }
  }

  return base.sort((a, b) => a.round - b.round);
}

function upsertSingleIdea(ideasDoc, rawPatch, appendRoundFlag, today) {
  const { appendRound, newRound, ...ideaPatch } = rawPatch;
  if (!ideaPatch.id) {
    throw new Error('Idea upsert payload is missing required "id" field.');
  }

  const existingIdx = ideasDoc.ideas.findIndex((item) => item.id === ideaPatch.id);
  const existing = existingIdx >= 0 ? ideasDoc.ideas[existingIdx] : null;

  const extraRounds = appendRound ?? newRound;
  let mergedRounds;
  if (existing) {
    if (extraRounds) {
      const baseAfterPatch = ideaPatch.discussionRounds
        ? mergeDiscussionRounds(
            existing.discussionRounds,
            ideaPatch.discussionRounds,
            appendRoundFlag,
            today
          )
        : existing.discussionRounds;
      mergedRounds = mergeDiscussionRounds(baseAfterPatch, extraRounds, true, today);
    } else if (ideaPatch.discussionRounds) {
      mergedRounds = mergeDiscussionRounds(
        existing.discussionRounds,
        ideaPatch.discussionRounds,
        appendRoundFlag,
        today
      );
    } else {
      mergedRounds = existing.discussionRounds;
    }
  } else {
    const initialRounds = ideaPatch.discussionRounds ?? extraRounds ?? [];
    mergedRounds = mergeDiscussionRounds([], initialRounds, false, today);
  }

  const baseRecord = existing ?? {
    id: ideaPatch.id,
    title: '',
    subtitle: '',
    summary: '',
    category: 'agent-infra',
    tags: [],
    status: 'exploring',
    maturity: 25,
    discussedWith: '随便问',
    createdAt: ideaPatch.createdAt ?? today,
    updatedAt: today,
    sparkOrigin: '',
    coreHypothesis: '',
    painPoints: [],
    discussionRounds: [],
    proposedPlan: {
      architectureModules: [],
      mvpFirstSteps: [],
    },
    feasibility: {
      scoreOrLevel: '',
      hardChallenges: [],
      computeAndHardwareNeeds: '',
    },
    promotion: {
      targetProjectId: ideaPatch.id.replace(/^idea-/, ''),
      targetWorkspaceDir: ideaPatch.id.replace(/^idea-/, '').replace(/-/g, '_'),
      targetRepoSlug: ideaPatch.id.replace(/^idea-/, ''),
      defaultVisibility: 'private',
      initialMilestone: '完成立项初始化与首阶段基线实验',
      promotedProjectId: null,
    },
  };

  const merged = {
    ...baseRecord,
    ...ideaPatch,
    createdAt: existing?.createdAt ?? ideaPatch.createdAt ?? today,
    updatedAt: ideaPatch.updatedAt ?? today,
    maturity:
      typeof (ideaPatch.maturity ?? baseRecord.maturity) === 'number'
        ? Math.max(0, Math.min(100, Math.round(ideaPatch.maturity ?? baseRecord.maturity)))
        : baseRecord.maturity,
    discussionRounds: mergedRounds,
    proposedPlan: deepMergeObject(baseRecord.proposedPlan, ideaPatch.proposedPlan),
    feasibility: deepMergeObject(baseRecord.feasibility, ideaPatch.feasibility),
    promotion: {
      ...deepMergeObject(baseRecord.promotion, ideaPatch.promotion),
      promotedProjectId:
        ideaPatch.promotion?.promotedProjectId !== undefined
          ? ideaPatch.promotion.promotedProjectId
          : baseRecord.promotion?.promotedProjectId ?? null,
    },
  };

  if (existingIdx >= 0) {
    ideasDoc.ideas[existingIdx] = merged;
  } else {
    ideasDoc.ideas.unshift(merged);
  }

  return {
    id: merged.id,
    created: existingIdx < 0,
    roundsCount: merged.discussionRounds.length,
    idea: merged,
  };
}

function runUpsertMode(opts, today) {
  const ideasDoc = loadJsonFile(IDEAS_PATH, {
    schemaVersion: '1.0.0',
    updatedAt: today,
    ideas: [],
  });
  const siteData = loadJsonFile(SITE_DATA_PATH);
  const projectIds = new Set((siteData.projects ?? []).map((p) => p.id));

  const absPatchPath = path.resolve(process.cwd(), opts.upsertFile);
  const payload = loadJsonFile(absPatchPath);

  const touched = [];
  if (Array.isArray(payload.ideas)) {
    for (const entry of payload.ideas) {
      touched.push(upsertSingleIdea(ideasDoc, entry, opts.appendRound, today));
    }
  } else if (payload.idea && typeof payload.idea === 'object') {
    touched.push(
      upsertSingleIdea(
        ideasDoc,
        {
          ...payload.idea,
          ...(payload.appendRound ? { appendRound: payload.appendRound } : {}),
          ...(payload.newRound ? { newRound: payload.newRound } : {}),
        },
        opts.appendRound,
        today
      )
    );
  } else if (payload.id) {
    touched.push(upsertSingleIdea(ideasDoc, payload, opts.appendRound, today));
  } else {
    throw new Error(
      'Unsupported idea patch JSON structure. Expected { id, ... }, { idea, appendRound? }, or { ideas: [...] }.'
    );
  }

  ideasDoc.updatedAt = today;

  const errors = [];
  const seenIds = new Set();
  for (const idea of ideasDoc.ideas) {
    if (seenIds.has(idea.id)) {
      errors.push(`Duplicate idea id detected: "${idea.id}"`);
    }
    seenIds.add(idea.id);
    errors.push(...validateIdeaRecord(idea, projectIds));
  }

  const nextIdeasJson = `${JSON.stringify(ideasDoc, null, 2)}\n`;
  errors.push(...scanPrivacy(nextIdeasJson, 'src/data/ideas_data.json'));

  if (errors.length > 0) {
    console.error('\n[FAIL] Idea sync aborted due to schema / privacy gate errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  if (opts.dryRun) {
    console.log('\n[DRY-RUN OK] Idea upsert passed all schema & privacy gates:');
    for (const item of touched) {
      console.log(
        `  * ${item.created ? 'CREATE' : 'UPDATE'} ${item.id} | status=${item.idea.status} | maturity=${item.idea.maturity}% | rounds=${item.roundsCount}`
      );
    }
    process.exit(0);
  }

  fs.writeFileSync(IDEAS_PATH, nextIdeasJson, 'utf8');
  console.log('\n[OK] Idea Incubation Vault updated successfully:');
  for (const item of touched) {
    console.log(
      `  * ${item.created ? 'CREATED' : 'UPDATED'} ${item.id} -> maturity=${item.idea.maturity}% (${item.idea.status}), rounds=${item.roundsCount}`
    );
  }

  if (opts.push) {
    const label = touched.length === 1 ? touched[0].id : `${touched.length}-ideas`;
    runGitPush(['src/data/ideas_data.json'], `chore(ideas): sync ${label} in idea vault`);
  }
}

function buildPromotedProjectAndDossier(idea, projectId, repoUrl, repoVisibility, today) {
  const workspaceDir =
    idea.promotion?.targetWorkspaceDir || projectId.replace(/-/g, '_');
  const initialMilestone =
    idea.promotion?.initialMilestone ||
    idea.proposedPlan?.mvpFirstSteps?.[0] ||
    '完成立项初始化与首阶段 MVP 基线验证';

  const modules = idea.proposedPlan?.architectureModules ?? [];
  const mvpSteps = idea.proposedPlan?.mvpFirstSteps ?? [];
  const rounds = idea.discussionRounds ?? [];
  const latestOpenQuestion =
    rounds[rounds.length - 1]?.openQuestions?.[0] ??
    '收敛首阶段实验指标与对比基线配置';

  const plannedMilestones = mvpSteps.slice(1, 4).map((step) => ({
    title: step.length > 54 ? `${step.slice(0, 52)}…` : step,
    done: false,
    current: false,
    description: step,
  }));

  const projectItem = {
    id: projectId,
    originIdeaId: idea.id,
    title: idea.title,
    titleEn: idea.titleEn ?? idea.title,
    subtitle: idea.subtitle,
    category: idea.category,
    status: 'active',
    statusText: '进行中',
    progress: 10,
    updatedAt: today,
    featured: false,
    accent: CATEGORY_ACCENT_MAP[idea.category] ?? 'blue',
    priority: 82,
    summary: `${idea.summary} 核心假设：${idea.coreHypothesis}`,
    highlights: modules.slice(0, 5).map((m) => `${m.name}：${m.role}`),
    metrics: [
      {
        label: '立项来源',
        value: '想法孵化池',
        detail: `经与${idea.discussedWith} ${rounds.length} 轮推演转化`,
      },
      {
        label: '协同架构模块',
        value: `${modules.length} 大核心单元`,
        detail: idea.feasibility?.scoreOrLevel ?? '路线已锁定',
      },
      {
        label: '当前阶段',
        value: '立项启动 (10%)',
        detail: initialMilestone,
      },
    ],
    techStack: (idea.tags ?? []).slice(0, 6),
    milestones: [
      {
        title: `想法孵化池多轮推演收口与正式立项（源自 ${idea.id}）`,
        done: true,
        date: today,
        description: `完成 ${rounds.length} 轮核心假设论证与 ${modules.length} 大技术模块拆解。`,
      },
      {
        title: initialMilestone,
        done: false,
        current: true,
        date: today,
        description: mvpSteps[0] ?? initialMilestone,
      },
      ...plannedMilestones,
    ],
    nextStepOrBlocker: mvpSteps[0] ?? initialMilestone,
    repoUrl,
    repoVisibility,
    suggestedRepoUrl: null,
  };

  const deepDossier = {
    executiveSummary: `本项目由想法孵化池课题「${idea.title}」（ID: ${idea.id}）经 ${rounds.length} 轮深度推演后正式立项转化。${idea.summary} 核心科学/工程立论：${idea.coreHypothesis}`,
    problemAndMotivation: {
      background: idea.sparkOrigin,
      corePainPoints: idea.painPoints ?? [],
      ourApproach: {
        title: '核心破局路线与协同架构支柱（源自想法孵化池）',
        summary: idea.coreHypothesis,
        pillars: modules.map(
          (m) => `${m.name}（${m.role}）：${m.keyMechanism}`
        ),
      },
    },
    architecture: {
      overview: `围绕「${idea.subtitle}」构建 ${modules.length} 大核心架构单元，并遵循 MVP 最小可行性验证路线逐阶段落地。`,
      pipelineSteps: mvpSteps.map((step, idx) => ({
        step: String(idx + 1).padStart(2, '0'),
        title:
          idx === 0
            ? 'MVP 首阶段基线与瓶颈剖析'
            : `阶段 0${idx + 1} 核心机制验证`,
        subtitle: idx === 0 ? '当前焦点阶段' : '规划验证阶段',
        detail: step,
      })),
      coreModules: modules.map((m) => ({
        name: m.name,
        role: m.role,
        techDetail: m.keyMechanism,
      })),
    },
    quantitativeResults: {
      sectionTitle: '立项可行性评估与模块验证基线矩阵',
      summary: `可行性评估：${idea.feasibility?.scoreOrLevel ?? '高可行性'}。算力与硬件/仿真资源需求：${idea.feasibility?.computeAndHardwareNeeds ?? '按阶段配置'}`,
      table: {
        caption: `${idea.title} — 核心模块职责与关键机制验证矩阵`,
        columns: ['核心架构模块', '系统角色定位', '核心机制与拟验证指标'],
        rows: modules.map((m) => [m.name, m.role, m.keyMechanism]),
        highlightRows: [0],
      },
      keyFindings: (idea.feasibility?.hardChallenges ?? []).map((ch, idx) => ({
        title: `核心技术挑战 #0${idx + 1}`,
        metric: '重点攻关',
        detail: ch,
      })),
    },
    codebaseMap: [
      {
        path: 'README.md',
        kind: 'file',
        role: '立项总纲与架构契约',
        description: `记录 ${workspaceDir} 核心科学假设、系统模块边界与复现指南。`,
      },
      {
        path: 'docs/idea_incubation_log.md',
        kind: 'file',
        role: '多轮头脑风暴归档',
        description: `完整保留立项前与${idea.discussedWith}开展的 ${rounds.length} 轮深度推演结论与开放性问题。`,
      },
      {
        path: 'src/',
        kind: 'dir',
        role: '核心架构与原型源码',
        description: `承载 ${modules.length} 大架构模块的仿真/系统原型实现。`,
      },
      {
        path: 'experiments/',
        kind: 'dir',
        role: 'MVP Profiling 与评测脚本',
        description: '存放真实工作负载轨迹采集、基线对照配置与定量实验输出。',
      },
    ],
    chronologicalLog: [
      ...rounds.map((r) => ({
        period: r.date,
        title: `想法孵化 Round ${r.round}：${r.topic}`,
        status: 'done',
        summary: (r.keyConclusions ?? []).join('；'),
        deliverables: [
          `${(r.keyConclusions ?? []).length} 项核心推演结论`,
          ...((r.openQuestions ?? []).length > 0
            ? [`${r.openQuestions.length} 项开放议题`]
            : []),
        ],
      })),
      {
        period: today,
        title: `正式立项启动：${initialMilestone}`,
        status: 'current',
        summary: `完成从想法孵化池（${idea.id}）向正式项目（${projectId}）的一键转化，绑定仓库 ${repoUrl} 并启动首阶段 MVP 实验。`,
        deliverables:
          idea.proposedPlan?.targetVenuesOrDeliverables?.length > 0
            ? idea.proposedPlan.targetVenuesOrDeliverables
            : ['正式立项架构基线', 'MVP 首阶段验证计划'],
      },
    ],
    restartAndNextPlaybook: {
      currentStateDiagnosis: `项目刚由想法孵化池（${idea.id}）正式立项转化（当前进度 10%），正推进首里程碑「${initialMilestone}」。当前首要待收敛议题：${latestOpenQuestion}`,
      entryFilesToReadFirst: [
        {
          path: 'README.md',
          reason: '核对立项核心假设、模块分工与首阶段实验指标口径',
        },
        {
          path: 'experiments/',
          reason: '执行首阶段 MVP 工作负载 Profiling 与基线采集脚本',
        },
      ],
      quickRunCommands: [
        {
          label: '克隆正式仓库至预设相对工作区',
          command: `git clone ${repoUrl}.git ${workspaceDir}`,
          description: '拉取项目源码至本地相对目录并核对实验环境',
        },
      ],
      nextActionChecklist: mvpSteps.map((step, idx) => ({
        task: step,
        done: false,
        priority: idx === 0 ? 'P0' : 'P1',
      })),
    },
  };

  return { projectItem, deepDossier };
}

function runPromoteMode(opts, today) {
  const ideasDoc = loadJsonFile(IDEAS_PATH);
  const siteData = loadJsonFile(SITE_DATA_PATH);
  const dossierDoc = ensureDossierRoot(loadJsonFile(DOSSIERS_PATH, {}));
  const repoManifest = fs.existsSync(REPO_MANIFEST_PATH)
    ? loadJsonFile(REPO_MANIFEST_PATH)
    : null;

  const ideaIdx = (ideasDoc.ideas ?? []).findIndex(
    (item) => item.id === opts.promote
  );
  if (ideaIdx < 0) {
    throw new Error(
      `Idea "${opts.promote}" not found in src/data/ideas_data.json.`
    );
  }

  const idea = ideasDoc.ideas[ideaIdx];
  const projectId = opts.projectId || idea.promotion?.targetProjectId;
  if (!projectId || !/^[a-z0-9][a-z0-9-_]{1,63}$/.test(projectId)) {
    throw new Error(
      `Invalid target project ID "${projectId ?? ''}" (must be lowercase kebab-case).`
    );
  }

  const repoUrl =
    opts.repo ||
    (idea.promotion?.targetRepoSlug
      ? `https://github.com/754717731/${idea.promotion.targetRepoSlug}`
      : '');
  if (!repoUrl || !GITHUB_REPO_URL_RE.test(repoUrl)) {
    throw new Error(
      `--repo is required and must be a valid GitHub repository URL (https://github.com/<owner>/<repo>), got "${repoUrl}".`
    );
  }

  const repoVisibility =
    opts.visibility || idea.promotion?.defaultVisibility || 'private';
  if (!VALID_VISIBILITIES.has(repoVisibility)) {
    throw new Error(
      `--visibility must be "private" or "public", got "${repoVisibility}".`
    );
  }

  const { projectItem, deepDossier } = buildPromotedProjectAndDossier(
    idea,
    projectId,
    repoUrl,
    repoVisibility,
    today
  );

  // Upsert formal project in siteData.projects
  const existingProjIdx = (siteData.projects ?? []).findIndex(
    (p) => p.id === projectId
  );
  const createdNewProject = existingProjIdx < 0;
  if (existingProjIdx >= 0) {
    siteData.projects[existingProjIdx] = {
      ...siteData.projects[existingProjIdx],
      ...projectItem,
      originIdeaId: idea.id,
      updatedAt: today,
    };
  } else {
    siteData.projects.unshift(projectItem);
  }

  siteData.generatedAt = today;
  if (siteData.profile && typeof siteData.profile === 'object') {
    siteData.profile.snapshotDate = today;
  }

  // Upsert 6-module deep dossier
  dossierDoc.map[projectId] = deepMergeObject(
    dossierDoc.map[projectId] ?? {},
    deepDossier
  );

  // Sync repo_links_manifest.json if present
  if (repoManifest && repoManifest.projects && typeof repoManifest.projects === 'object') {
    repoManifest.projects[projectId] = {
      ...(repoManifest.projects[projectId] ?? {}),
      repoUrl,
      repoVisibility,
    };
    repoManifest.verifiedCount = Object.keys(repoManifest.projects).length;
    repoManifest.generatedAt = `${today}T00:00:00Z`;
  }

  // Update idea status -> promoted, maturity -> 100, promotedProjectId -> projectId
  ideasDoc.ideas[ideaIdx] = {
    ...idea,
    status: 'promoted',
    maturity: 100,
    updatedAt: today,
    promotion: {
      ...idea.promotion,
      promotedProjectId: projectId,
    },
  };
  ideasDoc.updatedAt = today;

  // Comprehensive schema + referential + privacy validation across ALL files
  const errors = [];
  const projectIds = new Set();
  for (const p of siteData.projects ?? []) {
    if (projectIds.has(p.id)) {
      errors.push(`Duplicate project id in site_data.json: "${p.id}"`);
    }
    projectIds.add(p.id);
    if (!dossierDoc.map[p.id]) {
      errors.push(`Missing deep dossier entry for project "${p.id}"`);
    }
  }

  for (const item of ideasDoc.ideas ?? []) {
    errors.push(...validateIdeaRecord(item, projectIds));
  }

  const nextIdeasJson = `${JSON.stringify(ideasDoc, null, 2)}\n`;
  const nextSiteJson = `${JSON.stringify(siteData, null, 2)}\n`;
  const nextDossierJson = serializeDossierDoc(dossierDoc);
  const nextManifestJson = repoManifest
    ? `${JSON.stringify(repoManifest, null, 2)}\n`
    : null;

  errors.push(...scanPrivacy(nextIdeasJson, 'src/data/ideas_data.json'));
  errors.push(...scanPrivacy(nextSiteJson, 'src/data/site_data.json'));
  errors.push(...scanPrivacy(nextDossierJson, 'src/data/deep_dossiers.json'));
  if (nextManifestJson) {
    errors.push(
      ...scanPrivacy(nextManifestJson, 'src/data/repo_links_manifest.json')
    );
  }

  if (errors.length > 0) {
    console.error('\n[FAIL] Promotion aborted due to schema / privacy gate errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  if (opts.dryRun) {
    console.log('\n[DRY-RUN OK] Idea-to-Project promotion verified (0 schema errors, 0 privacy violations):');
    console.log(`  * Source Idea       : ${idea.id} -> status="promoted", maturity=100%, promotedProjectId="${projectId}"`);
    console.log(`  * Formal Project    : ${createdNewProject ? 'CREATE' : 'UPDATE'} "${projectId}" | status=active | progress=10% | originIdeaId="${idea.id}"`);
    console.log(`  * GitHub Repo       : ${repoUrl} (${repoVisibility})`);
    console.log(`  * Deep Dossier      : Generated 6-module RawDeepDossier (${deepDossier.architecture.coreModules.length} coreModules, ${deepDossier.architecture.pipelineSteps.length} pipelineSteps, ${deepDossier.chronologicalLog.length} log entries)`);
    console.log('  * Disk files untouched (--dry-run).\n');
    process.exit(0);
  }

  fs.writeFileSync(IDEAS_PATH, nextIdeasJson, 'utf8');
  fs.writeFileSync(SITE_DATA_PATH, nextSiteJson, 'utf8');
  if (fs.existsSync(MIRROR_SITE_DATA_PATH)) {
    fs.writeFileSync(MIRROR_SITE_DATA_PATH, nextSiteJson, 'utf8');
  }
  fs.writeFileSync(DOSSIERS_PATH, nextDossierJson, 'utf8');
  if (nextManifestJson) {
    fs.writeFileSync(REPO_MANIFEST_PATH, nextManifestJson, 'utf8');
  }

  console.log('\n[OK] Idea successfully promoted to Formal Project:');
  console.log(`  * Idea "${idea.id}" -> status=promoted, maturity=100%, promotedProjectId="${projectId}"`);
  console.log(`  * Project "${projectId}" (${createdNewProject ? 'CREATED' : 'UPDATED'}) -> 10% (active) | ${repoUrl} [${repoVisibility}]`);
  console.log(`  * 6-module Deep Dossier written to src/data/deep_dossiers.json`);

  if (opts.push) {
    const filesToStage = ['src/data/'];
    if (fs.existsSync(MIRROR_SITE_DATA_PATH)) {
      filesToStage.push('data/site_data.json');
    }
    runGitPush(
      filesToStage,
      `feat(promote): promote ${idea.id} to formal project ${projectId}`
    );
  }
}

function runGitPush(filesToStage, commitMsg) {
  console.log(`\n[GIT] Staging ${filesToStage.join(', ')}...`);
  execFileSync('git', ['add', ...filesToStage], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });

  const statusOut = execFileSync(
    'git',
    ['status', '--porcelain', ...filesToStage],
    {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    }
  ).trim();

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

  if (opts.upsertFile && opts.promote) {
    console.error('[ERROR] Cannot combine --upsert-file and --promote in the same invocation.');
    process.exit(1);
  }

  if (!opts.upsertFile && !opts.promote) {
    console.error('[ERROR] Specify either --upsert-file <patch.json> or --promote <idea-id>. Use --help for usage.');
    process.exit(1);
  }

  const today = getTodayIsoDate();
  try {
    if (opts.upsertFile) {
      runUpsertMode(opts, today);
    } else {
      runPromoteMode(opts, today);
    }
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }
}

main();
