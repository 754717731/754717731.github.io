import rawData from '../data/site_data.json';
import type {
  NormalizedProjectItem,
  NormalizedSiteData,
  ProjectStatus,
  ProjectStatusInput,
  SiteData,
} from '../types/portfolio';

export const STATUS_META: Record<
  ProjectStatus,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    badgeClass: string;
    barClass: string;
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
    order: 1,
  },
  milestone_done: {
    label: '阶段完成',
    shortLabel: '阶段完成',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
    badgeClass:
      'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300 border-emerald-500/15 dark:border-emerald-400/25',
    barClass: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    order: 2,
  },
  paused: {
    label: '搁置',
    shortLabel: '搁置',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
    badgeClass:
      'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300 border-amber-500/15 dark:border-amber-400/25',
    barClass: 'bg-gradient-to-r from-amber-500 to-orange-400',
    order: 3,
  },
  archived: {
    label: '归档',
    shortLabel: '归档',
    dotClass: 'bg-[#86868B]',
    badgeClass:
      'bg-black/[0.05] text-[#6E6E73] dark:bg-white/[0.08] dark:text-[#A1A1A6] border-black/[0.06] dark:border-white/[0.1]',
    barClass: 'bg-[#86868B]',
    order: 4,
  },
};

export const STATUS_FILTER_ORDER: Array<'all' | ProjectStatus> = [
  'all',
  'active',
  'milestone_done',
  'paused',
  'archived',
];

export function normalizeStatus(status: ProjectStatusInput): ProjectStatus {
  switch (status) {
    case 'active':
    case '进行中':
      return 'active';
    case 'milestone_done':
    case '阶段完成':
      return 'milestone_done';
    case 'paused':
    case '搁置':
      return 'paused';
    case 'archived':
    case '归档':
      return 'archived';
    default:
      return 'active';
  }
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function loadSiteData(): NormalizedSiteData {
  const source = rawData as SiteData;

  const projects: NormalizedProjectItem[] = (source.projects ?? []).map(
    (item) => ({
      ...item,
      status: normalizeStatus(item.status),
      progress: clampProgress(item.progress),
      techStack: item.techStack ?? [],
      metrics: item.metrics ?? [],
      timeline: item.timeline ?? [],
      blockers: item.blockers ?? [],
      nextSteps: item.nextSteps ?? [],
    })
  );

  return {
    ...source,
    projects,
  };
}
