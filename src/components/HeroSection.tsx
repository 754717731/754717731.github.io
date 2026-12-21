import React from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Flame,
  FolderGit2,
  Layers,
  MapPin,
  Milestone,
  PauseCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  CategoryInfo,
  NormalizedProjectItem,
  ProfileInfo,
  StatusFilterGroup,
} from '../types/portfolio';

interface HeroSectionProps {
  profile: ProfileInfo;
  categories: CategoryInfo[];
  projects: NormalizedProjectItem[];
  generatedAt: string;
  onQuickFilter: (status: StatusFilterGroup) => void;
  onNavigateRoadmap: () => void;
  onNavigateRepos: () => void;
  onOpenSpotlight: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  categories,
  projects,
  generatedAt,
  onQuickFilter,
  onNavigateRoadmap,
  onNavigateRepos,
  onOpenSpotlight,
}) => {
  const totalCount = projects.length;
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const milestoneCount = projects.filter(
    (p) => p.status === 'milestone'
  ).length;
  const completedCount = projects.filter(
    (p) => p.status === 'completed'
  ).length;
  const doneTotal = milestoneCount + completedCount;
  const pausedCount = projects.filter((p) => p.status === 'paused').length;
  const linkedRepoCount = projects.filter((p) => Boolean(p.repoUrl)).length;
  const privateRepoCount = projects.filter(
    (p) => Boolean(p.repoUrl) && p.repoVisibility === 'private'
  ).length;
  const localReadyCount = totalCount - linkedRepoCount;

  const telemetryItems: Array<{
    key: string;
    label: string;
    value: string;
    sub: string;
    icon: React.ReactNode;
    accentClass: string;
    onClick: () => void;
  }> = [
    {
      key: 'total',
      label: '项目总数',
      value: `${totalCount}`,
      sub: `${categories.length} 大研究与工程领域`,
      icon: <Layers className="h-3.5 w-3.5" />,
      accentClass: 'text-apple-ink dark:text-apple-darkInk',
      onClick: () => onQuickFilter('all'),
    },
    {
      key: 'active',
      label: '进行中',
      value: `${activeCount}`,
      sub: '高活跃核心主线',
      icon: <Flame className="h-3.5 w-3.5 text-[#0071E3] dark:text-[#2997FF]" />,
      accentClass: 'text-[#0071E3] dark:text-[#2997FF]',
      onClick: () => onQuickFilter('active'),
    },
    {
      key: 'done',
      label: '阶段收官 / 已完结',
      value: `${doneTotal}`,
      sub: `${milestoneCount} 里程碑 · ${completedCount} 已完成`,
      icon: (
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-[#30D158]" />
      ),
      accentClass: 'text-emerald-600 dark:text-[#30D158]',
      onClick: () => onQuickFilter('done'),
    },
    {
      key: 'paused',
      label: '搁置待重启',
      value: `${pausedCount}`,
      sub: '点击进入重启对比台',
      icon: <PauseCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />,
      accentClass: 'text-amber-600 dark:text-amber-400',
      onClick: onNavigateRoadmap,
    },
    {
      key: 'repos',
      label: 'GitHub 代码仓库',
      value: `${linkedRepoCount}`,
      sub:
        privateRepoCount > 0
          ? `含 ${privateRepoCount} 科研私仓 · 查看总览`
          : `+${localReadyCount} 本地就绪 · 查看总览`,
      icon: (
        <FolderGit2 className="h-3.5 w-3.5 text-apple-inkSecondary dark:text-apple-darkInkSecondary" />
      ),
      accentClass: 'text-apple-ink dark:text-apple-darkInk',
      onClick: onNavigateRepos,
    },
  ];

  return (
    <section
      id="overview"
      className="relative overflow-hidden pb-6 pt-8 sm:pb-8 sm:pt-10 lg:pt-11"
    >
      {/* Subtle Apple ambient wash (restrained, no neon) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-28 mx-auto h-80 max-w-4xl rounded-full bg-gradient-to-b from-[#0071E3]/[0.07] via-slate-400/[0.03] to-transparent blur-3xl dark:from-[#2997FF]/[0.11] dark:via-slate-500/[0.04]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl">
          {/* Status & Meta Capsule Row */}
          <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white/90 px-3 py-0.5 text-xs font-medium text-apple-ink shadow-sm dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInk">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {profile.availability}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
            <span className="text-xs tabular-nums text-apple-inkTertiary">
              · 快照更新 {generatedAt}
            </span>
          </div>

          {/* Research Domain Kicker */}
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-blue sm:text-sm dark:text-apple-blueDark">
            {profile.title}
          </p>

          {/* Manifesto Display Headline */}
          <h1 className="apple-headline-gradient text-balance text-3xl font-semibold tracking-tight sm:text-5xl lg:text-[2.95rem] lg:leading-[1.12]">
            {profile.headline}
          </h1>

          {/* Subheadline */}
          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-apple-inkSecondary sm:text-base dark:text-apple-darkInkSecondary">
            {profile.subheadline}
          </p>

          {/* Primary Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onQuickFilter('all')}
              className="inline-flex items-center gap-2 rounded-full bg-apple-blue px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#0077ED] active:scale-[0.98] dark:bg-apple-blueDark dark:text-black dark:hover:bg-[#47A6FF]"
            >
              浏览全部 {totalCount} 个项目
              <ArrowDownRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNavigateRoadmap}
              className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/[0.08] px-5 py-2 text-sm font-medium text-amber-800 transition-all hover:bg-amber-500/[0.14] active:scale-[0.98] dark:border-amber-400/25 dark:bg-amber-400/[0.1] dark:text-amber-300 dark:hover:bg-amber-400/[0.16]"
            >
              <Milestone className="h-4 w-4" />
              演进与重启中枢 ({pausedCount})
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onNavigateRepos}
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.09] bg-white px-5 py-2 text-sm font-medium text-apple-ink transition-all hover:bg-black/[0.03] active:scale-[0.98] dark:border-white/[0.14] dark:bg-apple-darkSurface dark:text-apple-darkInk dark:hover:bg-apple-darkElevated"
            >
              <FolderGit2 className="h-4 w-4" />
              GitHub 仓库总览
            </button>
            <button
              type="button"
              onClick={onOpenSpotlight}
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/75 px-4 py-2 text-xs font-medium text-apple-inkSecondary transition-all hover:bg-white hover:text-apple-ink dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.1]"
            >
              <Search className="h-3.5 w-3.5" />
              <span>跨项目检索</span>
              <kbd className="rounded bg-black/[0.05] px-1.5 py-0.5 font-mono text-[10px] dark:bg-white/[0.08]">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        {/* Executive Telemetry Bar (5 Interactive Apple Data Capsules) */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3.5">
          {telemetryItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className="apple-card apple-card-interactive group flex flex-col justify-between rounded-[22px] px-4 py-3.5 text-left sm:px-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {item.label}
                </span>
                <span className="opacity-90 transition-transform duration-200 group-hover:scale-110">
                  {item.icon}
                </span>
              </div>
              <p
                className={`mt-2 text-3xl font-semibold tracking-tight tabular-nums ${item.accentClass}`}
              >
                {item.value}
              </p>
              <p className="mt-1 text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                {item.sub}
              </p>
            </button>
          ))}
        </div>

        {/* Current Focus Ribbon */}
        {profile.currentFocus && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-2xl border border-black/[0.05] bg-white/75 px-4 py-2 text-xs text-apple-inkSecondary dark:border-white/[0.08] dark:bg-apple-darkSurface/85 dark:text-apple-darkInkSecondary">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
            <span className="font-semibold text-apple-ink dark:text-apple-darkInk">
              当前主线聚焦
            </span>
            <span className="text-apple-inkTertiary">/</span>
            <span>{profile.currentFocus}</span>
          </div>
        )}
      </div>
    </section>
  );
};
