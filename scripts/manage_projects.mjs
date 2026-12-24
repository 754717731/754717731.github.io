#!/usr/bin/env node
/**
 * Lightweight CLI for inspecting, auditing, and validating `src/data/site_data.json`,
 * `src/data/deep_dossiers.json`, `src/data/repo_links_manifest.json`, and `src/data/ideas_data.json`.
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
const MIRROR_DATA_PATH = path.join(ROOT_DIR, 'data', 'site_data.json');
const DOSSIERS_PATH = path.join(ROOT_DIR, 'src', 'data', 'deep_dossiers.json');
const IDEAS_PATH = path.join(ROOT_DIR, 'src', 'data', 'ideas_data.json');
const REPO_MANIFEST_PATH = path.join(
  ROOT_DIR,
  'src',
  'data',
  'repo_links_manifest.json'
);

const VALID_STATUSES = new Set([
  'active',
  'milestone',
  'completed',
  'paused',
  'archived',
]);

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

const VALID_IDEA_VISIBILITIES = new Set(['private', 'public']);

const SENSITIVE_PATTERNS = [
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'OpenAI/Anthropic Key', regex: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: 'Password Assignment',
    regex: /\b(password|passwd|secret_key|api_key|access_token)\s*[:=]\s*["']?[^\s"']{4,}/i,
  },
  {
    name: 'Student ID / Personal ID',
    regex: /(学号\s*[:：]?\s*\d{6,}|身份证\s*[:：]?\s*\d{15,18}|\b(?:20\d{2})\d{6,8}\b)/,
  },
  {
    name: 'Freelance/Xianyu Leak',
    regex: /(闲鱼|外包接单|商业外包|代写|接单报价|闲鱼单|外包单)/,
  },
  { name: 'Local Drive Path', regex: /\b[A-Za-z]:[\\/][^\s"']*/ },
];

function loadJson() {
  if (!fs.existsSync(DATA_PATH)) {
    console.error(`[ERROR] Data file not found: ${DATA_PATH}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return { raw, data: JSON.parse(raw) };
}

function loadOptionalJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf8');
  return { raw, data: JSON.parse(raw) };
}

function countDossiers(dossierData) {
  if (!dossierData || typeof dossierData !== 'object') return 0;
  const container = dossierData.dossiers ?? dossierData.projects ?? dossierData;
  if (Array.isArray(container)) return container.length;
  return Object.keys(container).filter(
    (k) => k !== 'schemaVersion' && k !== 'description' && k !== 'generatedAt'
  ).length;
}

function cmdStats(data) {
  const projects = data.projects ?? [];
  const categories = new Map((data.categories ?? []).map((c) => [c.id, c.name]));
  const dossierFile = loadOptionalJson(DOSSIERS_PATH);
  const ideasFile = loadOptionalJson(IDEAS_PATH);
  const ideasCount = Array.isArray(ideasFile?.data?.ideas)
    ? ideasFile.data.ideas.length
    : 0;

  const statusCounts = {
    active: 0,
    milestone: 0,
    completed: 0,
    paused: 0,
    archived: 0,
  };
  const catCounts = new Map();
  let publicRepos = 0;
  let privateRepos = 0;
  let localReady = 0;
  let progressSum = 0;

  for (const p of projects) {
    statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1;
    catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
    if (p.repoUrl && p.repoVisibility === 'private') privateRepos += 1;
    else if (p.repoUrl) publicRepos += 1;
    else localReady += 1;
    progressSum += Number(p.progress ?? 0);
  }

  const avgProgress = projects.length
    ? Math.round(progressSum / projects.length)
    : 0;
  const dossierCount = dossierFile ? countDossiers(dossierFile.data) : 0;

  console.log('\n======================================================');
  console.log(`  ${data.profile?.displayName ?? 'Portfolio'} — Project Progress Summary`);
  console.log(
    `  Snapshot: ${data.profile?.snapshotDate ?? data.generatedAt ?? 'N/A'} | Total: ${projects.length} projects | Avg: ${avgProgress}%`
  );
  console.log('======================================================\n');

  console.log('Status Breakdown:');
  console.log(`  - active (进行中)          : ${statusCounts.active}`);
  console.log(`  - paused (搁置待拾起)       : ${statusCounts.paused}`);
  console.log(`  - milestone (阶段里程碑)    : ${statusCounts.milestone}`);
  console.log(`  - completed (已完成)       : ${statusCounts.completed}`);
  console.log(`  - archived (历史归档)      : ${statusCounts.archived}`);
  console.log(
    `  - GitHub Repos             : ${publicRepos} Public · ${privateRepos} Private · ${localReady} Local Ready`
  );
  console.log(`  - Deep Dossiers            : ${dossierCount}/${projects.length}`);
  console.log(`  - Idea Incubation Vault    : ${ideasCount} ideas\n`);

  console.log('Domain Breakdown:');
  for (const [id, count] of catCounts.entries()) {
    console.log(`  - ${categories.get(id) ?? id} (${id}): ${count}`);
  }

  console.log('\nFlagship Projects (Featured in Bento):');
  for (const p of projects.filter((item) => item.featured)) {
    console.log(
      `  * [${String(p.progress).padStart(3)}%] ${p.title} (${p.status}) — ${p.subtitle}`
    );
  }
  console.log('');
}

function cmdPaused(data) {
  const paused = (data.projects ?? [])
    .filter((p) => p.status === 'paused')
    .sort((a, b) => b.progress - a.progress);

  console.log(
    `\nPaused Projects Recovery Queue (${paused.length} items, sorted by closest to done):\n`
  );
  for (const p of paused) {
    const doneMs = (p.milestones ?? []).filter((m) => m.done).length;
    const totalMs = (p.milestones ?? []).length;
    const currentMs = (p.milestones ?? []).find((m) => m.current)?.title ?? '未标记';
    console.log(
      `  [${String(p.progress).padStart(3)}%] ${p.title}  (里程碑 ${doneMs}/${totalMs} · 当前节点: ${currentMs})`
    );
    console.log(`        卡点/下一步: ${p.nextStepOrBlocker}`);
    console.log(
      `        仓库状态: ${p.repoUrl ?? `本地就绪 → ${p.suggestedRepoUrl ?? '待命名'}`}\n`
    );
  }
}

function scanRawForPrivacy(rawText, label, errors) {
  for (const rule of SENSITIVE_PATTERNS) {
    const match = rawText.match(rule.regex);
    if (match) {
      errors.push(
        `Privacy/security violation in ${label} [${rule.name}]: matched "${match[0]}"`
      );
    }
  }
}

function validateIdeasDocument(ideasDoc, categoryIds, projectIds, errors) {
  const seenIdeaIds = new Set();

  if (!ideasDoc || typeof ideasDoc !== 'object' || Array.isArray(ideasDoc)) {
    errors.push('src/data/ideas_data.json: root must be a JSON object');
    return seenIdeaIds;
  }

  if (typeof ideasDoc.schemaVersion !== 'string' || !ideasDoc.schemaVersion.trim()) {
    errors.push('src/data/ideas_data.json: missing schemaVersion');
  }
  if (typeof ideasDoc.updatedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ideasDoc.updatedAt)) {
    errors.push('src/data/ideas_data.json: updatedAt must match YYYY-MM-DD');
  }
  if (!Array.isArray(ideasDoc.ideas)) {
    errors.push('src/data/ideas_data.json: ideas must be an array');
    return seenIdeaIds;
  }

  for (const [idx, idea] of ideasDoc.ideas.entries()) {
    const prefix = `ideas[${idx}] (${idea?.id ?? 'unknown'})`;
    if (!idea || typeof idea !== 'object') {
      errors.push(`${prefix}: entry must be an object`);
      continue;
    }

    if (!idea.id || !/^[a-z0-9][a-z0-9-_]{1,79}$/.test(idea.id)) {
      errors.push(`${prefix}: invalid or missing id (use lowercase kebab-case)`);
    } else if (seenIdeaIds.has(idea.id)) {
      errors.push(`${prefix}: duplicate idea id "${idea.id}"`);
    }
    if (idea.id) seenIdeaIds.add(idea.id);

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

    if (!VALID_IDEA_CATEGORIES.has(idea.category) || !categoryIds.has(idea.category)) {
      errors.push(
        `${prefix}: invalid category "${idea.category}". Must be one of ${[...VALID_IDEA_CATEGORIES].join(', ')}`
      );
    }

    if (!VALID_IDEA_STATUSES.has(idea.status)) {
      errors.push(
        `${prefix}: invalid status "${idea.status}". Must be one of ${[...VALID_IDEA_STATUSES].join(', ')}`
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
      for (const [rIdx, r] of idea.discussionRounds.entries()) {
        const rPrefix = `${prefix}.discussionRounds[${rIdx}]`;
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
          errors.push(`${rPrefix}: keyConclusions must be a non-empty array`);
        }
        if (!Array.isArray(r?.openQuestions)) {
          errors.push(`${rPrefix}: openQuestions must be an array`);
        }
      }
    }

    const plan = idea.proposedPlan;
    if (!plan || typeof plan !== 'object') {
      errors.push(`${prefix}: missing proposedPlan object`);
    } else {
      if (!Array.isArray(plan.architectureModules) || plan.architectureModules.length === 0) {
        errors.push(`${prefix}.proposedPlan: architectureModules must be a non-empty array`);
      } else {
        for (const [mIdx, mod] of plan.architectureModules.entries()) {
          if (!mod?.name?.trim() || !mod?.role?.trim() || !mod?.keyMechanism?.trim()) {
            errors.push(
              `${prefix}.proposedPlan.architectureModules[${mIdx}]: requires non-empty name, role, and keyMechanism`
            );
          }
        }
      }
      if (!Array.isArray(plan.mvpFirstSteps) || plan.mvpFirstSteps.length === 0) {
        errors.push(`${prefix}.proposedPlan: mvpFirstSteps must be a non-empty array`);
      }
    }

    const feas = idea.feasibility;
    if (!feas || typeof feas !== 'object') {
      errors.push(`${prefix}: missing feasibility object`);
    } else {
      if (typeof feas.scoreOrLevel !== 'string' || !feas.scoreOrLevel.trim()) {
        errors.push(`${prefix}.feasibility: missing scoreOrLevel`);
      }
      if (!Array.isArray(feas.hardChallenges) || feas.hardChallenges.length === 0) {
        errors.push(`${prefix}.feasibility: hardChallenges must be a non-empty array`);
      }
      if (typeof feas.computeAndHardwareNeeds !== 'string' || !feas.computeAndHardwareNeeds.trim()) {
        errors.push(`${prefix}.feasibility: missing computeAndHardwareNeeds`);
      }
    }

    const promo = idea.promotion;
    if (!promo || typeof promo !== 'object') {
      errors.push(`${prefix}: missing promotion contract object`);
    } else {
      if (!promo.targetProjectId || !/^[a-z0-9][a-z0-9-_]{1,63}$/.test(promo.targetProjectId)) {
        errors.push(`${prefix}.promotion: invalid targetProjectId (use kebab-case)`);
      }
      if (
        typeof promo.targetWorkspaceDir !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(promo.targetWorkspaceDir)
      ) {
        errors.push(
          `${prefix}.promotion: targetWorkspaceDir must be a pure relative folder name without drive letters or slashes, got "${promo.targetWorkspaceDir ?? ''}"`
        );
      }
      if (
        typeof promo.targetRepoSlug !== 'string' ||
        !/^[A-Za-z0-9_.-]+$/.test(promo.targetRepoSlug)
      ) {
        errors.push(`${prefix}.promotion: invalid targetRepoSlug "${promo.targetRepoSlug ?? ''}"`);
      }
      if (!VALID_IDEA_VISIBILITIES.has(promo.defaultVisibility)) {
        errors.push(`${prefix}.promotion: defaultVisibility must be "private" or "public"`);
      }
      if (typeof promo.initialMilestone !== 'string' || !promo.initialMilestone.trim()) {
        errors.push(`${prefix}.promotion: missing initialMilestone`);
      }
      if (promo.promotedProjectId !== null && typeof promo.promotedProjectId !== 'string') {
        errors.push(`${prefix}.promotion: promotedProjectId must be string or null`);
      }
      if (typeof promo.promotedProjectId === 'string') {
        if (!promo.promotedProjectId.trim()) {
          errors.push(`${prefix}.promotion: promotedProjectId cannot be empty string (use null)`);
        } else if (!projectIds.has(promo.promotedProjectId)) {
          errors.push(
            `${prefix}.promotion: promotedProjectId "${promo.promotedProjectId}" does not exist in site_data.json projects`
          );
        }
      }
      if (idea.status === 'promoted' && !promo.promotedProjectId) {
        errors.push(
          `${prefix}: status is "promoted" but promotion.promotedProjectId is null`
        );
      }
    }
  }

  return seenIdeaIds;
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
    if (!p.repoUrl) {
      errors.push(`${prefix}: missing repoUrl (must bind a real GitHub URL)`);
    } else if (!/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(p.repoUrl)) {
      errors.push(`${prefix}: invalid repoUrl "${p.repoUrl}"`);
    }
    if (
      p.suggestedRepoUrl &&
      !/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(p.suggestedRepoUrl)
    ) {
      errors.push(`${prefix}: invalid suggestedRepoUrl "${p.suggestedRepoUrl}"`);
    }
  }

  // Privacy & secret scan on site_data.json
  scanRawForPrivacy(raw, 'src/data/site_data.json', errors);

  // Verify mirror data/site_data.json stays synchronized if present
  if (fs.existsSync(MIRROR_DATA_PATH)) {
    const mirrorRaw = fs.readFileSync(MIRROR_DATA_PATH, 'utf8');
    scanRawForPrivacy(mirrorRaw, 'data/site_data.json', errors);
    if (mirrorRaw.replace(/\r\n/g, '\n') !== raw.replace(/\r\n/g, '\n')) {
      warnings.push(
        'data/site_data.json differs from src/data/site_data.json (run sync script to align mirror)'
      );
    }
  }

  // Validate required deep_dossiers.json
  let dossierCount = 0;
  try {
    const dossierFile = loadOptionalJson(DOSSIERS_PATH);
    if (dossierFile) {
      dossierCount = countDossiers(dossierFile.data);
      const dossierContainer =
        dossierFile.data.dossiers ?? dossierFile.data.projects ?? dossierFile.data;
      for (const p of data.projects ?? []) {
        if (!dossierContainer || !dossierContainer[p.id]) {
          errors.push(`Missing deep dossier entry for project "${p.id}"`);
        }
      }
      scanRawForPrivacy(dossierFile.raw, 'src/data/deep_dossiers.json', errors);
    } else {
      errors.push('Missing required src/data/deep_dossiers.json');
    }
  } catch (err) {
    errors.push(`Failed to parse src/data/deep_dossiers.json: ${err.message}`);
  }

  // Validate required ideas_data.json
  let ideasCount = 0;
  let seenIdeaIds = new Set();
  try {
    const ideasFile = loadOptionalJson(IDEAS_PATH);
    if (ideasFile) {
      ideasCount = Array.isArray(ideasFile.data?.ideas)
        ? ideasFile.data.ideas.length
        : 0;
      seenIdeaIds = validateIdeasDocument(
        ideasFile.data,
        categoryIds,
        seenIds,
        errors
      );
      scanRawForPrivacy(ideasFile.raw, 'src/data/ideas_data.json', errors);
    } else {
      errors.push('Missing required src/data/ideas_data.json');
    }
  } catch (err) {
    errors.push(`Failed to parse src/data/ideas_data.json: ${err.message}`);
  }

  // Cross-validate project.originIdeaId backlinks against ideas_data.json
  for (const [idx, p] of (data.projects ?? []).entries()) {
    if (p.originIdeaId !== undefined && p.originIdeaId !== null) {
      const prefix = `projects[${idx}] (${p.id ?? 'unknown'})`;
      if (typeof p.originIdeaId !== 'string' || !p.originIdeaId.trim()) {
        errors.push(`${prefix}: invalid originIdeaId`);
      } else if (!seenIdeaIds.has(p.originIdeaId)) {
        errors.push(
          `${prefix}: originIdeaId "${p.originIdeaId}" does not exist in src/data/ideas_data.json`
        );
      }
    }
  }

  // Validate optional repo_links_manifest.json if present
  try {
    const manifestFile = loadOptionalJson(REPO_MANIFEST_PATH);
    if (manifestFile) {
      scanRawForPrivacy(
        manifestFile.raw,
        'src/data/repo_links_manifest.json',
        errors
      );
    }
  } catch (err) {
    errors.push(
      `Failed to parse src/data/repo_links_manifest.json: ${err.message}`
    );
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
    `\n[OK] Validation passed: ${data.projects.length} projects, ${data.categories.length} categories, ${dossierCount} deep dossiers, ${ideasCount} ideas, 0 schema errors, 0 privacy violations.\n`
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
    console.log(
      'Usage: node scripts/manage_projects.mjs [stats|paused|validate|all]'
    );
    process.exit(1);
}
