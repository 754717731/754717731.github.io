import rawData from '../data/site_data.json';
import type {
  CategoryInfo,
  NormalizedProjectItem,
  NormalizedSiteData,
  ProjectStatus,
  ProjectStatusInput,
  SiteData,
  StatusFilterGroup,
} from '../types/portfolio';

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

export function loadSiteData(): NormalizedSiteData {
  const source = rawData as SiteData;
  const categoryMap = new Map<string, CategoryInfo>(
    (source.categories ?? []).map((cat) => [cat.id, cat])
  );

  const projects: NormalizedProjectItem[] = (source.projects ?? []).map(
    (item) => {
      const cat = categoryMap.get(item.category);
      const milestones = item.milestones ?? [];
      const completedMilestones = milestones.filter((m) => m.done).length;
      const currentMilestone =
        milestones.find((m) => m.current) ??
        milestones.find((m) => !m.done) ??
        null;

      return {
        ...item,
        status: normalizeStatus(item.status),
        progress: clampProgress(item.progress),
        highlights: item.highlights ?? [],
        metrics: item.metrics ?? [],
        techStack: item.techStack ?? [],
        milestones,
        nextStepOrBlocker: item.nextStepOrBlocker ?? '',
        categoryName: cat?.name ?? item.category,
        categoryNameEn: cat?.nameEn ?? item.category,
        completedMilestones,
        totalMilestones: milestones.length,
        currentMilestoneTitle: currentMilestone?.title ?? null,
      };
    }
  );

  return {
    ...source,
    projects,
  };
}
