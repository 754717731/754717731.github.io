import rawIdeasData from '../data/ideas_data.json';
import rawData from '../data/site_data.json';
import type {
  ActionChecklistItem,
  ArchitectureCoreModule,
  ArchitecturePipelineStep,
  CategoryInfo,
  ChronologicalLogEntry,
  CodebaseNode,
  EntryFileGuide,
  IdeaCategory,
  IdeaItem,
  IdeasDataDocument,
  IdeaStatus,
  IdeaStatusFilter,
  KeyFindingItem,
  NormalizedDeepDossier,
  NormalizedIdeaItem,
  NormalizedProjectItem,
  NormalizedSiteData,
  PainPointItem,
  ProjectItem,
  ProjectStatus,
  ProjectStatusInput,
  QuantitativeTable,
  QuickRunCommand,
  RawDeepDossier,
  RepoVisibility,
  SecondaryRepoInput,
  SecondaryRepoLink,
  SiteData,
  StatusFilterGroup,
} from '../types/portfolio';

/* -------------------------------------------------------------------------- */
/*  Optional Companion Data Files (Graceful Parallel Branch Integration)      */
/* -------------------------------------------------------------------------- */

const deepDossierModules = import.meta.glob<{ default: unknown }>(
  '../data/deep_dossiers.json',
  { eager: true }
);

const repoManifestModules = import.meta.glob<{ default: unknown }>(
  '../data/repo_links_manifest.json',
  { eager: true }
);

export const STATUS_META: Record<
  ProjectStatus,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    badgeClass: string;
    barClass: string;
    ringStroke: string;
    order: number;
  }
> = {
  active: {
    label: '进行中',
    shortLabel: '进行中',
    dotClass: 'bg-[#0071E3] dark:bg-[#2997FF]',
    badgeClass:
      'bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#64B5FF] border-[#0071E3]/15 dark:border-[#2997FF]/25',
    barClass: 'bg-gradient-to-r from-[#0071E3] to-[#2997FF]',
    ringStroke: '#0071E3',
    order: 1,
  },
  paused: {
    label: '搁置待拾起',
    shortLabel: '搁置',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 border-amber-500/20 dark:border-amber-400/25',
    barClass: 'bg-gradient-to-r from-amber-500 to-orange-400',
    ringStroke: '#F59E0B',
    order: 2,
  },
  milestone: {
    label: '阶段里程碑',
    shortLabel: '里程碑',
    dotClass: 'bg-teal-500 dark:bg-teal-400',
    badgeClass:
      'bg-teal-500/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300 border-teal-500/20 dark:border-teal-400/25',
    barClass: 'bg-gradient-to-r from-teal-500 to-emerald-400',
    ringStroke: '#14B8A6',
    order: 3,
  },
  completed: {
    label: '已完成',
    shortLabel: '已完成',
    dotClass: 'bg-emerald-500 dark:bg-[#30D158]',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158] border-emerald-500/20 dark:border-[#30D158]/25',
    barClass: 'bg-gradient-to-r from-emerald-500 to-[#30D158]',
    ringStroke: '#10B981',
    order: 4,
  },
  archived: {
    label: '历史归档',
    shortLabel: '归档',
    dotClass: 'bg-[#86868B]',
    badgeClass:
      'bg-black/[0.045] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6] border-black/[0.06] dark:border-white/[0.1]',
    barClass: 'bg-[#86868B]',
    ringStroke: '#86868B',
    order: 5,
  },
};

export const STATUS_FILTER_TABS: Array<{
  key: StatusFilterGroup;
  label: string;
}> = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '进行中' },
  { key: 'paused', label: '搁置待拾起' },
  { key: 'done', label: '阶段完成' },
  { key: 'archived', label: '历史归档' },
];

export const IDEA_STATUS_META: Record<
  IdeaStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    dotClass: string;
    badgeClass: string;
    barClass: string;
    ringStroke: string;
    order: number;
  }
> = {
  exploring: {
    label: '深化推演中',
    shortLabel: '推演中',
    description: '正开展多轮架构拆解、瓶颈论证与技术路线收敛',
    dotClass: 'bg-[#0071E3] dark:bg-[#2997FF]',
    badgeClass:
      'bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#64B5FF] border-[#0071E3]/15 dark:border-[#2997FF]/25',
    barClass: 'bg-gradient-to-r from-[#0071E3] to-[#2997FF]',
    ringStroke: '#0071E3',
    order: 1,
  },
  ready: {
    label: '方案成熟待立项',
    shortLabel: '待立项',
    description: '技术路线与 MVP 实验清晰，随时可一键升级为正式项目',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 border-amber-500/20 dark:border-amber-400/25',
    barClass: 'bg-gradient-to-r from-amber-500 to-orange-400',
    ringStroke: '#F59E0B',
    order: 2,
  },
  spark: {
    label: '灵感初现',
    shortLabel: '灵感初现',
    description: '捕捉到高价值原始问题与破局直觉，待展开系统讨论',
    dotClass: 'bg-purple-500 dark:bg-purple-400',
    badgeClass:
      'bg-purple-500/10 text-purple-700 dark:bg-purple-400/15 dark:text-purple-300 border-purple-500/20 dark:border-purple-400/25',
    barClass: 'bg-gradient-to-r from-purple-500 to-indigo-400',
    ringStroke: '#A855F7',
    order: 3,
  },
  promoted: {
    label: '已转正式项目',
    shortLabel: '已立项',
    description: '已完成正式立项转化并沉淀至项目矩阵与深度档案库',
    dotClass: 'bg-emerald-500 dark:bg-[#30D158]',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158] border-emerald-500/20 dark:border-[#30D158]/25',
    barClass: 'bg-gradient-to-r from-emerald-500 to-[#30D158]',
    ringStroke: '#10B981',
    order: 4,
  },
  shelved: {
    label: '暂缓归档',
    shortLabel: '暂缓',
    description: '阶段性封存推演脉络，等待算力条件或前置技术成熟后唤醒',
    dotClass: 'bg-[#86868B]',
    badgeClass:
      'bg-black/[0.045] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6] border-black/[0.06] dark:border-white/[0.1]',
    barClass: 'bg-[#86868B]',
    ringStroke: '#86868B',
    order: 5,
  },
};

export const IDEA_STATUS_FILTER_TABS: Array<{
  key: IdeaStatusFilter;
  label: string;
}> = [
  { key: 'all', label: '全部' },
  { key: 'spark', label: '灵感初现' },
  { key: 'exploring', label: '深化推演中' },
  { key: 'ready', label: '待立项' },
  { key: 'promoted', label: '已转正式项目' },
  { key: 'shelved', label: '暂缓' },
];

const VALID_IDEA_CATEGORIES = new Set<IdeaCategory>([
  'ai-research',
  'vision-remote-sensing',
  'agent-infra',
  'fullstack-hardware',
]);

const VALID_IDEA_STATUSES = new Set<IdeaStatus>([
  'spark',
  'exploring',
  'ready',
  'promoted',
  'shelved',
]);

export function matchesStatusFilter(
  status: ProjectStatus,
  filter: StatusFilterGroup
): boolean {
  if (filter === 'all') return true;
  if (filter === 'done') return status === 'milestone' || status === 'completed';
  return status === filter;
}

export function normalizeStatus(status: ProjectStatusInput): ProjectStatus {
  switch (status) {
    case 'active':
    case '进行中':
      return 'active';
    case 'milestone':
    case '阶段里程碑':
      return 'milestone';
    case 'completed':
    case 'milestone_done':
    case '阶段完成':
    case '已完成':
      return 'completed';
    case 'paused':
    case '暂停推进':
    case '搁置':
    case '搁置待拾起':
      return 'paused';
    case 'archived':
    case '归档':
    case '已归档':
    case '历史归档':
      return 'archived';
    default:
      return 'active';
  }
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function extractRepoSlug(url: string | null | undefined): string {
  if (!url) return '';
  return url
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');
}

export function getRepoVisibilityLabel(
  visibility: RepoVisibility,
  hasRepoUrl: boolean
): {
  short: string;
  full: string;
  isPrivate: boolean;
  isPublic: boolean;
} {
  if (!hasRepoUrl || visibility === 'local-ready') {
    return {
      short: '本地就绪',
      full: '本地 Git 就绪',
      isPrivate: false,
      isPublic: false,
    };
  }
  if (visibility === 'private') {
    return {
      short: 'Private Repo',
      full: 'GitHub · Private Repo',
      isPrivate: true,
      isPublic: false,
    };
  }
  return {
    short: 'Public',
    full: 'GitHub · Public',
    isPrivate: false,
    isPublic: true,
  };
}

/* -------------------------------------------------------------------------- */
/*  Companion File Parsers (deep_dossiers.json & repo_links_manifest.json)    */
/* -------------------------------------------------------------------------- */

interface RepoManifestPatch {
  repoUrl?: string | null;
  repoVisibility?: RepoVisibility;
  secondaryRepoUrls?: SecondaryRepoInput[];
}

function parseDeepDossierMap(): Map<string, RawDeepDossier> {
  const map = new Map<string, RawDeepDossier>();
  const mod = Object.values(deepDossierModules)[0];
  if (!mod || !mod.default || typeof mod.default !== 'object') return map;

  const raw = mod.default as Record<string, unknown>;
  const container =
    (raw.dossiers as unknown) ?? (raw.projects as unknown) ?? raw;

  if (Array.isArray(container)) {
    for (const entry of container) {
      if (entry && typeof entry === 'object') {
        const obj = entry as RawDeepDossier;
        const id = obj.id ?? obj.projectId;
        if (id) map.set(id, obj);
      }
    }
  } else if (container && typeof container === 'object') {
    for (const [key, val] of Object.entries(
      container as Record<string, unknown>
    )) {
      if (
        key === 'schemaVersion' ||
        key === 'description' ||
        key === 'generatedAt'
      ) {
        continue;
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        map.set(key, val as RawDeepDossier);
      }
    }
  }

  return map;
}

function normalizeVisibilityInput(val: unknown): RepoVisibility | undefined {
  if (typeof val !== 'string') return undefined;
  const lower = val.toLowerCase().trim();
  if (lower === 'public') return 'public';
  if (lower === 'private') return 'private';
  if (lower === 'local-ready' || lower === 'local') return 'local-ready';
  return undefined;
}

function parseRepoManifest(): {
  patches: Map<string, RepoManifestPatch>;
  accountGithubUrl?: string;
} {
  const patches = new Map<string, RepoManifestPatch>();
  let accountGithubUrl: string | undefined;

  const mod = Object.values(repoManifestModules)[0];
  if (!mod || !mod.default || typeof mod.default !== 'object') {
    return { patches };
  }

  const raw = mod.default as Record<string, unknown>;
  if (typeof raw.profileGithubUrl === 'string' && raw.profileGithubUrl.trim()) {
    accountGithubUrl = raw.profileGithubUrl.trim();
  } else if (typeof raw.githubUrl === 'string' && raw.githubUrl.trim()) {
    accountGithubUrl = raw.githubUrl.trim();
  } else if (typeof raw.githubOwner === 'string' && raw.githubOwner.trim()) {
    accountGithubUrl = `https://github.com/${raw.githubOwner.trim()}`;
  } else if (typeof raw.owner === 'string' && raw.owner.trim()) {
    accountGithubUrl = `https://github.com/${raw.owner.trim()}`;
  }

  const container =
    (raw.repos as unknown) ??
    (raw.projects as unknown) ??
    (raw.items as unknown) ??
    raw;

  const ingestRecord = (id: string, item: Record<string, unknown>) => {
    const repoUrl =
      typeof item.repoUrl === 'string'
        ? item.repoUrl
        : typeof item.url === 'string'
          ? item.url
          : undefined;
    const repoVisibility = normalizeVisibilityInput(
      item.repoVisibility ?? item.visibility
    );
    const secondary = Array.isArray(item.secondaryRepoUrls)
      ? (item.secondaryRepoUrls as SecondaryRepoInput[])
      : undefined;

    patches.set(id, {
      ...(repoUrl !== undefined ? { repoUrl } : {}),
      ...(repoVisibility !== undefined ? { repoVisibility } : {}),
      ...(secondary !== undefined ? { secondaryRepoUrls: secondary } : {}),
    });
  };

  if (Array.isArray(container)) {
    for (const entry of container) {
      if (entry && typeof entry === 'object') {
        const rec = entry as Record<string, unknown>;
        const id =
          (typeof rec.id === 'string' && rec.id) ||
          (typeof rec.projectId === 'string' && rec.projectId) ||
          '';
        if (id) ingestRecord(id, rec);
      }
    }
  } else if (container && typeof container === 'object') {
    for (const [key, val] of Object.entries(
      container as Record<string, unknown>
    )) {
      if (
        key === 'schemaVersion' ||
        key === 'generatedAt' ||
        key === 'owner' ||
        key === 'githubOwner' ||
        key === 'githubUrl' ||
        key === 'profileGithubUrl' ||
        key === 'verifiedCount'
      ) {
        continue;
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        ingestRecord(key, val as Record<string, unknown>);
      }
    }
  }

  return { patches, accountGithubUrl };
}

function normalizeSecondaryRepos(
  input?: SecondaryRepoInput[]
): SecondaryRepoLink[] {
  if (!Array.isArray(input)) return [];
  const result: SecondaryRepoLink[] = [];
  for (const item of input) {
    if (typeof item === 'string' && item.trim()) {
      result.push({
        label: extractRepoSlug(item) || '关联仓库',
        url: item.trim(),
      });
    } else if (item && typeof item === 'object' && item.url) {
      result.push({
        label:
          item.label ||
          item.name ||
          extractRepoSlug(item.url) ||
          '关联仓库',
        url: item.url,
        visibility: item.visibility,
      });
    }
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/*  Deep Dossier Normalizer + Smart Fallback Synthesizer                      */
/* -------------------------------------------------------------------------- */

function normalizeLogStatus(raw?: string): 'done' | 'current' | 'todo' {
  const s = (raw ?? '').toLowerCase().trim();
  if (
    s === 'done' ||
    s === 'completed' ||
    s === 'finished' ||
    s === '已完成'
  ) {
    return 'done';
  }
  if (
    s === 'current' ||
    s === 'in_progress' ||
    s === 'active' ||
    s === 'paused' ||
    s === '进行中' ||
    s === '当前'
  ) {
    return 'current';
  }
  return 'todo';
}

function normalizeTable(
  rawTable?: NonNullable<RawDeepDossier['quantitativeResults']>['table'],
  fallbackCaption?: string
): QuantitativeTable | null {
  if (!rawTable) return null;
  let headers = rawTable.headers ?? rawTable.columns ?? [];
  const rawRows = rawTable.rows ?? [];
  if (rawRows.length === 0) return null;

  let rows: string[][];
  if (Array.isArray(rawRows[0])) {
    rows = (rawRows as Array<Array<string | number>>).map((r) =>
      r.map((cell) => String(cell ?? ''))
    );
  } else {
    const objRows = rawRows as Array<Record<string, string | number>>;
    if (headers.length === 0) {
      headers = Object.keys(objRows[0] ?? {});
    }
    rows = objRows.map((obj) => headers.map((h) => String(obj[h] ?? '')));
  }

  if (headers.length === 0) return null;

  const highlightRows: number[] = [];
  if (Array.isArray(rawTable.highlightRows)) {
    highlightRows.push(...rawTable.highlightRows);
  } else if (typeof rawTable.highlightRowIndex === 'number') {
    highlightRows.push(rawTable.highlightRowIndex);
  }

  return {
    caption: rawTable.caption ?? rawTable.title ?? fallbackCaption,
    headers,
    rows,
    highlightRows,
  };
}

function synthesizeDeepDossier(
  item: ProjectItem,
  status: ProjectStatus,
  categoryName: string
): NormalizedDeepDossier {
  const milestones = item.milestones ?? [];
  const doneCount = milestones.filter((m) => m.done).length;
  const currentMs =
    milestones.find((m) => m.current) ?? milestones.find((m) => !m.done);

  const painPoints: PainPointItem[] = [
    {
      title: '核心场景挑战',
      description: `在「${categoryName}」方向下，需要解决 ${item.subtitle} 相关的精度、可靠性与工程落地平衡问题。`,
    },
    ...(item.highlights.slice(0, 2).map((hl, idx) => ({
      title: idx === 0 ? '关键技术攻关点' : '系统边界约束',
      description: `针对「${hl}」所对应的底层瓶颈，传统基线方法在可复现性或扩展性上存在明显短板。`,
    })) as PainPointItem[]),
  ];

  const pipelineSteps: ArchitecturePipelineStep[] =
    milestones.length > 0
      ? milestones.map((ms, idx) => ({
          step: String(idx + 1).padStart(2, '0'),
          title: ms.title,
          subtitle: ms.done
            ? '已完成阶段'
            : ms.current
              ? '当前焦点阶段'
              : '规划中阶段',
          description:
            ms.description ??
            (ms.done
              ? `已完成该核心阶段的全部验证目标，并沉淀至 ${item.title} 主线成果。`
              : item.nextStepOrBlocker || '按既定里程碑推进验证与收口。'),
        }))
      : [
          {
            step: '01',
            title: '问题建模与数据构建',
            description: item.summary,
          },
          {
            step: '02',
            title: '核心方法实现与实验验证',
            description: item.highlights.join('；') || item.subtitle,
          },
        ];

  const coreModules: ArchitectureCoreModule[] = (
    item.techStack.length > 0 ? item.techStack : ['Core Pipeline']
  )
    .slice(0, 4)
    .map((tech, idx) => ({
      name: `${tech} 模块`,
      role: idx === 0 ? '核心运行时 / 主框架' : '关键支撑组件',
      details:
        item.highlights[idx] ??
        `承担 ${item.title} 中与 ${tech} 相关的底层计算、数据流调度或实验评测职责。`,
    }));

  const table: QuantitativeTable | null =
    item.metrics.length > 0
      ? {
          caption: `${item.title} 核心指标与阶段状态快照`,
          headers: ['指标维度', '当前实测 / 状态', '补充说明'],
          rows: item.metrics.map((m) => [
            m.label,
            m.value,
            m.detail ?? STATUS_META[status].label,
          ]),
          highlightRows: [0],
        }
      : null;

  const keyFindings: KeyFindingItem[] = item.highlights
    .slice(0, 3)
    .map((hl, idx) => ({
      title: `核心发现 #${idx + 1}`,
      metric: item.metrics[idx]?.value,
      description: hl,
    }));

  const repoSlug = extractRepoSlug(item.repoUrl ?? item.suggestedRepoUrl);

  const codebaseMap: CodebaseNode[] = [
    {
      path: 'README.md',
      type: 'file',
      role: '项目说明入口',
      description: `包含 ${item.title} 的背景说明、环境配置与复现步骤。`,
    },
    {
      path: 'src/',
      type: 'dir',
      role: '核心源码目录',
      description: `基于 ${item.techStack.slice(0, 3).join(' / ') || '主技术栈'} 构建的核心模块与实验脚本。`,
    },
    {
      path: 'experiments/',
      type: 'dir',
      role: '实验记录与评测输出',
      description: '存放关键消融日志、对比指标汇总与阶段报告。',
    },
  ];

  const chronologicalLog: ChronologicalLogEntry[] = milestones.map(
    (ms, idx) => ({
      period: ms.date ?? (idx === milestones.length - 1 ? item.updatedAt : `Phase ${idx + 1}`),
      title: ms.title,
      status: ms.done ? 'done' : ms.current ? 'current' : 'todo',
      summary:
        ms.description ??
        (ms.done
          ? '已完成阶段目标并形成阶段性产出。'
          : ms.current
            ? item.nextStepOrBlocker || '当前推进中的核心里程碑节点。'
            : '后续规划中的扩展与收口阶段。'),
      deliverables:
        ms.done && item.highlights[idx] ? [item.highlights[idx]] : [],
    })
  );

  const nextChecklist: ActionChecklistItem[] = [];
  if (item.nextStepOrBlocker) {
    nextChecklist.push({
      task: item.nextStepOrBlocker,
      done: status === 'completed' || status === 'archived',
      priority: 'P0',
    });
  }
  for (const ms of milestones) {
    if (!ms.done) {
      nextChecklist.push({
        task: `推进里程碑：${ms.title}`,
        done: false,
        priority: ms.current ? 'P0' : 'P1',
      });
    }
  }

  const quickRunCommands: QuickRunCommand[] = [
    {
      label: '克隆 / 定位代码仓库',
      command: repoSlug
        ? `git clone https://github.com/${repoSlug}.git`
        : `git status && git log -n 5 --oneline`,
      description: item.repoUrl
        ? '拉取最新主分支并核对工作区状态'
        : '确认本地仓库分支状态与最近提交记录',
    },
  ];

  return {
    executiveSummary: `${item.summary} 当前整体完成度 ${clampProgress(item.progress)}%（已完成 ${doneCount}/${milestones.length} 项里程碑），状态为「${STATUS_META[status].label}」。`,
    problemBackground: `面向「${categoryName}」核心议题：${item.subtitle}。`,
    corePainPoints: painPoints,
    ourApproach: {
      title: '核心工程与研究方法',
      summary: item.summary,
      pillars: item.highlights,
    },
    architecture: {
      overview: `以 ${item.techStack.join(' · ') || '模块化工程'} 为技术底座，围绕「${item.subtitle}」构建端到端可验证流水线。`,
      pipelineSteps,
      coreModules,
    },
    quantitativeResults: {
      summary:
        item.metrics.length > 0
          ? `目前已汇总 ${item.metrics.length} 项核心量化指标与 ${item.highlights.length} 条关键阶段成果。`
          : '当前处于架构设计与阶段整理期，完整评测矩阵随实验推进持续补充。',
      table,
      keyFindings,
    },
    codebaseMap,
    chronologicalLog,
    actionPlaybook: {
      currentStateDiagnosis: currentMs
        ? `当前停驻于「${currentMs.title}」（已完成 ${doneCount}/${milestones.length} 项里程碑）。${item.nextStepOrBlocker}`
        : item.nextStepOrBlocker ||
          `项目已完成全部 ${milestones.length} 项预设里程碑，处于稳定维护/归档状态。`,
      entryFilesToReadFirst: [
        {
          path: 'README.md',
          reason: '快速回顾项目目标、运行依赖与最新阶段说明',
        },
        {
          path: 'src/',
          reason: `定位 ${item.techStack[0] ?? '核心'} 主逻辑与实验入口脚本`,
        },
      ],
      quickRunCommands,
      nextActionChecklist: nextChecklist,
    },
    isSynthesized: true,
  };
}

function normalizeDeepDossier(
  raw: RawDeepDossier | undefined,
  item: ProjectItem,
  status: ProjectStatus,
  categoryName: string
): NormalizedDeepDossier {
  const fallback = synthesizeDeepDossier(item, status, categoryName);
  if (!raw) return fallback;

  const rawPainPoints =
    raw.corePainPoints ?? raw.problemAndMotivation?.corePainPoints;
  const painPoints: PainPointItem[] = Array.isArray(rawPainPoints)
    ? rawPainPoints.map((pt, idx) =>
        typeof pt === 'string'
          ? { title: `核心痛点 0${idx + 1}`, description: pt }
          : {
              title: pt.title ?? `核心痛点 0${idx + 1}`,
              description: pt.description ?? pt.detail ?? '',
            }
      )
    : fallback.corePainPoints;

  const rawApproach =
    raw.ourApproach ?? raw.problemAndMotivation?.ourApproach;
  let ourApproach = fallback.ourApproach;
  if (typeof rawApproach === 'string') {
    ourApproach = {
      title: '核心破局思路',
      summary: rawApproach,
      pillars: item.highlights,
    };
  } else if (Array.isArray(rawApproach)) {
    ourApproach = {
      title: '核心破局思路',
      summary: item.summary,
      pillars: rawApproach,
    };
  } else if (rawApproach && typeof rawApproach === 'object') {
    ourApproach = {
      title: rawApproach.title ?? '核心破局思路',
      summary:
        rawApproach.summary ??
        rawApproach.description ??
        item.summary,
      pillars:
        Array.isArray(rawApproach.pillars) &&
        rawApproach.pillars.length > 0
          ? rawApproach.pillars
          : item.highlights,
    };
  }

  const pipelineSteps: ArchitecturePipelineStep[] = Array.isArray(
    raw.architecture?.pipelineSteps
  )
    ? raw.architecture.pipelineSteps.map((st, idx) => {
        if (typeof st === 'string') {
          return {
            step: String(idx + 1).padStart(2, '0'),
            title: `阶段 ${idx + 1}`,
            description: st,
          };
        }
        const io =
          st.io ??
          (st.input || st.output
            ? `${st.input ?? ''} → ${st.output ?? ''}`.trim()
            : undefined);
        return {
          step: String(st.step ?? st.index ?? idx + 1).padStart(2, '0'),
          title: st.title ?? st.name ?? `阶段 ${idx + 1}`,
          subtitle: st.subtitle,
          description: st.description ?? st.detail ?? '',
          io,
        };
      })
    : fallback.architecture.pipelineSteps;

  const coreModules: ArchitectureCoreModule[] = Array.isArray(
    raw.architecture?.coreModules
  )
    ? raw.architecture.coreModules.map((m) => ({
        name: m.name ?? m.title ?? '核心模块',
        role: m.role ?? m.responsibility ?? '核心组件',
        details:
          m.details ??
          m.techDetail ??
          m.mathOrImpl ??
          m.implementation ??
          m.description ??
          '',
        path: m.path,
      }))
    : fallback.architecture.coreModules;

  const normalizedTable =
    normalizeTable(
      raw.quantitativeResults?.table,
      raw.quantitativeResults?.sectionTitle
    ) ?? fallback.quantitativeResults.table;

  const keyFindings: KeyFindingItem[] = Array.isArray(
    raw.quantitativeResults?.keyFindings
  )
    ? raw.quantitativeResults.keyFindings.map((kf, idx) =>
        typeof kf === 'string'
          ? { title: `关键发现 #${idx + 1}`, description: kf }
          : {
              title: kf.title ?? `关键发现 #${idx + 1}`,
              metric: kf.metric ?? kf.value,
              description: kf.description ?? kf.detail ?? '',
            }
      )
    : fallback.quantitativeResults.keyFindings;

  const codebaseMap: CodebaseNode[] = Array.isArray(raw.codebaseMap)
    ? raw.codebaseMap.map((node) => {
        const rawType = (node.type ?? node.kind ?? '').toLowerCase();
        const isDir =
          rawType === 'dir' ||
          rawType === 'directory' ||
          rawType === 'folder' ||
          node.path.endsWith('/');
        return {
          path: node.path,
          type: isDir ? 'dir' : 'file',
          role: node.role,
          description: node.description ?? node.summary ?? '',
        };
      })
    : fallback.codebaseMap;

  const chronologicalLog: ChronologicalLogEntry[] = Array.isArray(
    raw.chronologicalLog
  )
    ? raw.chronologicalLog.map((entry, idx) => ({
        period: entry.period ?? entry.date ?? item.updatedAt,
        title: entry.title ?? entry.phase ?? `阶段 ${idx + 1}`,
        status: normalizeLogStatus(entry.status),
        summary: entry.summary ?? entry.description ?? '',
        deliverables: Array.isArray(entry.deliverables)
          ? entry.deliverables
          : [],
      }))
    : fallback.chronologicalLog;

  const pbSource =
    raw.actionPlaybook ??
    raw.restartAndNextPlaybook ??
    raw.restartPlaybook ??
    raw.playbook ??
    raw;

  const entryFilesRaw =
    pbSource.entryFilesToReadFirst ?? raw.entryFilesToReadFirst;
  const entryFilesToReadFirst: EntryFileGuide[] = Array.isArray(entryFilesRaw)
    ? entryFilesRaw.map((ef) =>
        typeof ef === 'string'
          ? { path: ef, reason: '重启时优先阅读的核心入口文件' }
          : {
              path: ef.path,
              reason: ef.reason ?? ef.note ?? '核心入口文件',
            }
      )
    : fallback.actionPlaybook.entryFilesToReadFirst;

  const quickRunRaw = pbSource.quickRunCommands ?? raw.quickRunCommands;
  const quickRunCommands: QuickRunCommand[] = Array.isArray(quickRunRaw)
    ? quickRunRaw.map((cmd, idx) =>
        typeof cmd === 'string'
          ? { label: `快速命令 #${idx + 1}`, command: cmd }
          : {
              label: cmd.label ?? cmd.title ?? `快速命令 #${idx + 1}`,
              command: cmd.command,
              description: cmd.description,
            }
      )
    : fallback.actionPlaybook.quickRunCommands;

  const checklistRaw =
    pbSource.nextActionChecklist ?? raw.nextActionChecklist;
  const nextActionChecklist: ActionChecklistItem[] = Array.isArray(checklistRaw)
    ? checklistRaw.map((chk) =>
        typeof chk === 'string'
          ? { task: chk, done: false }
          : {
              task: chk.task ?? chk.title ?? chk.text ?? '',
              done: Boolean(chk.done),
              priority: chk.priority,
            }
      )
    : fallback.actionPlaybook.nextActionChecklist;

  return {
    executiveSummary: raw.executiveSummary ?? fallback.executiveSummary,
    problemBackground:
      raw.problemBackground ??
      raw.problemAndMotivation?.background ??
      raw.problemAndMotivation?.motivation ??
      raw.background ??
      raw.motivation ??
      fallback.problemBackground,
    corePainPoints: painPoints,
    ourApproach,
    architecture: {
      overview:
        raw.architecture?.overview ??
        raw.architecture?.summary ??
        fallback.architecture.overview,
      pipelineSteps,
      coreModules,
    },
    quantitativeResults: {
      summary:
        raw.quantitativeResults?.summary ??
        fallback.quantitativeResults.summary,
      table: normalizedTable,
      keyFindings,
    },
    codebaseMap,
    chronologicalLog,
    actionPlaybook: {
      currentStateDiagnosis:
        pbSource.currentStateDiagnosis ??
        raw.currentStateDiagnosis ??
        fallback.actionPlaybook.currentStateDiagnosis,
      entryFilesToReadFirst,
      quickRunCommands,
      nextActionChecklist,
    },
    isSynthesized: false,
  };
}

/* -------------------------------------------------------------------------- */
/*  Main Loader                                                               */
/* -------------------------------------------------------------------------- */

export function loadSiteData(): NormalizedSiteData {
  const source = rawData as SiteData;
  const ideasSource = (rawIdeasData ?? {
    schemaVersion: '1.0.0',
    updatedAt: source.generatedAt,
    ideas: [],
  }) as IdeasDataDocument;
  const dossierMap = parseDeepDossierMap();
  const { patches: repoPatches, accountGithubUrl } = parseRepoManifest();

  const categoryMap = new Map<string, CategoryInfo>(
    (source.categories ?? []).map((cat) => [cat.id, cat])
  );

  const promotedProjectToIdeaMap = new Map<string, string>();
  const ideas: NormalizedIdeaItem[] = (ideasSource.ideas ?? []).map(
    (rawIdea: IdeaItem) => {
      const category: IdeaCategory = VALID_IDEA_CATEGORIES.has(rawIdea.category)
        ? rawIdea.category
        : 'ai-research';
      const status: IdeaStatus = VALID_IDEA_STATUSES.has(rawIdea.status)
        ? rawIdea.status
        : 'exploring';
      const cat = categoryMap.get(category);
      const categoryName = cat?.name ?? category;
      const categoryNameEn = cat?.nameEn ?? category;
      const rounds = Array.isArray(rawIdea.discussionRounds)
        ? [...rawIdea.discussionRounds].sort((a, b) => a.round - b.round)
        : [];
      const promotedProjectId = rawIdea.promotion?.promotedProjectId ?? null;
      if (promotedProjectId) {
        promotedProjectToIdeaMap.set(promotedProjectId, rawIdea.id);
      }

      return {
        ...rawIdea,
        category,
        status,
        maturity: clampProgress(rawIdea.maturity),
        tags: Array.isArray(rawIdea.tags) ? rawIdea.tags : [],
        painPoints: Array.isArray(rawIdea.painPoints) ? rawIdea.painPoints : [],
        discussionRounds: rounds,
        proposedPlan: {
          architectureModules: Array.isArray(
            rawIdea.proposedPlan?.architectureModules
          )
            ? rawIdea.proposedPlan.architectureModules
            : [],
          mvpFirstSteps: Array.isArray(rawIdea.proposedPlan?.mvpFirstSteps)
            ? rawIdea.proposedPlan.mvpFirstSteps
            : [],
          targetVenuesOrDeliverables: Array.isArray(
            rawIdea.proposedPlan?.targetVenuesOrDeliverables
          )
            ? rawIdea.proposedPlan.targetVenuesOrDeliverables
            : undefined,
        },
        feasibility: {
          scoreOrLevel: rawIdea.feasibility?.scoreOrLevel ?? '待评估',
          hardChallenges: Array.isArray(rawIdea.feasibility?.hardChallenges)
            ? rawIdea.feasibility.hardChallenges
            : [],
          computeAndHardwareNeeds:
            rawIdea.feasibility?.computeAndHardwareNeeds ?? '待评估',
        },
        promotion: {
          targetProjectId: rawIdea.promotion?.targetProjectId ?? rawIdea.id,
          targetWorkspaceDir:
            rawIdea.promotion?.targetWorkspaceDir ??
            rawIdea.id.replace(/-/g, '_'),
          targetRepoSlug: rawIdea.promotion?.targetRepoSlug ?? rawIdea.id,
          defaultVisibility:
            rawIdea.promotion?.defaultVisibility === 'public'
              ? 'public'
              : 'private',
          initialMilestone:
            rawIdea.promotion?.initialMilestone ?? '完成立项启动与首阶段基线验证',
          promotedProjectId,
        },
        categoryName,
        categoryNameEn,
      };
    }
  );

  let dossierCoverageCount = 0;

  const projects: NormalizedProjectItem[] = (source.projects ?? []).map(
    (item) => {
      const cat = categoryMap.get(item.category);
      const categoryName = cat?.name ?? item.category;
      const categoryNameEn = cat?.nameEn ?? item.category;
      const status = normalizeStatus(item.status);
      const milestones = item.milestones ?? [];
      const completedMilestones = milestones.filter((m) => m.done).length;
      const currentMilestone =
        milestones.find((m) => m.current) ??
        milestones.find((m) => !m.done) ??
        null;

      const repoPatch = repoPatches.get(item.id);
      const repoUrl =
        repoPatch?.repoUrl !== undefined ? repoPatch.repoUrl : item.repoUrl;
      const repoVisibility: RepoVisibility =
        repoPatch?.repoVisibility ??
        item.repoVisibility ??
        (repoUrl ? 'public' : 'local-ready');
      const secondaryRepoUrls = normalizeSecondaryRepos(
        repoPatch?.secondaryRepoUrls ?? item.secondaryRepoUrls
      );

      const originIdeaId =
        item.originIdeaId ?? promotedProjectToIdeaMap.get(item.id);

      const rawDossier = item.deepDossier ?? dossierMap.get(item.id);
      const deepDossier = normalizeDeepDossier(
        rawDossier,
        { ...item, repoUrl, repoVisibility },
        status,
        categoryName
      );
      if (!deepDossier.isSynthesized) {
        dossierCoverageCount += 1;
      }

      return {
        ...item,
        ...(originIdeaId ? { originIdeaId } : {}),
        status,
        progress: clampProgress(item.progress),
        highlights: item.highlights ?? [],
        metrics: item.metrics ?? [],
        techStack: item.techStack ?? [],
        milestones,
        nextStepOrBlocker: item.nextStepOrBlocker ?? '',
        repoUrl,
        repoVisibility,
        secondaryRepoUrls,
        categoryName,
        categoryNameEn,
        completedMilestones,
        totalMilestones: milestones.length,
        currentMilestoneTitle: currentMilestone?.title ?? null,
        deepDossier,
      };
    }
  );

  const profile = {
    ...source.profile,
    githubUrl: accountGithubUrl ?? source.profile.githubUrl,
    snapshotDate: source.profile.snapshotDate ?? source.generatedAt,
  };

  return {
    ...source,
    profile,
    generatedAt: profile.snapshotDate ?? source.generatedAt,
    projects,
    ideas,
    ideasUpdatedAt: ideasSource.updatedAt ?? source.generatedAt,
    dossierCoverageCount,
  };
}
