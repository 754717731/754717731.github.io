import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Compass,
  Disc,
  Eye,
  FolderGit2,
  Github,
  Lock,
  PauseCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  STATUS_FILTER_TABS,
  STATUS_META,
  getRepoVisibilityLabel,
  matchesStatusFilter,
} from '../lib/loadSiteData';
import type {
  CategoryInfo,
  NormalizedProjectItem,
  StatusFilterGroup,
} from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface ProjectMatrixProps {
  categories: CategoryInfo[];
  projects: NormalizedProjectItem[];
  selectedCategory: string;
  selectedStatus: StatusFilterGroup;
  onSelectCategory: (categoryId: string) => void;
  onSelectStatus: (status: StatusFilterGroup) => void;
  onOpenDetailPage: (projectId: string) => void;
  onQuickPreview: (project: NormalizedProjectItem) => void;
  onNavigateRoadmap: () => void;
}

type SortKey = 'priority' | 'progress' | 'updated';

export const ProjectMatrix: React.FC<ProjectMatrixProps> = ({
  categories,
  projects,
  selectedCategory,
  selectedStatus,
  onSelectCategory,
  onSelectStatus,
  onOpenDetailPage,
  onQuickPreview,
  onNavigateRoadmap,
}) => {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('priority');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Press '/' anywhere outside inputs to jump to search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilterGroup, number> = {
      all: projects.length,
      active: 0,
      paused: 0,
      done: 0,
      archived: 0,
    };
    for (const p of projects) {
      if (p.status === 'active') counts.active += 1;
      else if (p.status === 'paused') counts.paused += 1;
      else if (p.status === 'milestone' || p.status === 'completed')
        counts.done += 1;
      else if (p.status === 'archived') counts.archived += 1;
    }
    return counts;
  }, [projects]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: projects.length };
    for (const p of projects) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [projects]);

  const pausedQueue = useMemo(
    () =>
      projects
        .filter((p) => p.status === 'paused')
        .sort((a, b) => b.progress - a.progress),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    const list = projects.filter((project) => {
      if (selectedCategory !== 'all' && project.category !== selectedCategory) {
        return false;
      }
      if (!matchesStatusFilter(project.status, selectedStatus)) {
        return false;
      }
      if (!keyword) return true;

      const haystack = [
        project.title,
        project.titleEn ?? '',
        project.subtitle,
        project.summary,
        project.categoryName,
        project.nextStepOrBlocker,
        ...project.highlights,
        ...project.techStack,
        ...project.milestones.map((m) => m.title),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });

    return [...list].sort((a, b) => {
      if (selectedStatus === 'paused' && sortBy === 'priority') {
        return b.progress - a.progress;
      }
      if (sortBy === 'progress') {
        return b.progress - a.progress;
      }
      if (sortBy === 'updated') {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      const prioDiff = (b.priority ?? 0) - (a.priority ?? 0);
      if (prioDiff !== 0) return prioDiff;
      const statusDiff =
        STATUS_META[a.status].order - STATUS_META[b.status].order;
      if (statusDiff !== 0) return statusDiff;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [projects, selectedCategory, selectedStatus, query, sortBy]);

  const hasFilters =
    selectedCategory !== 'all' ||
    selectedStatus !== 'all' ||
    query.trim() !== '';

  const resetFilters = () => {
    onSelectCategory('all');
    onSelectStatus('all');
    setQuery('');
  };

  return (
    <section id="projects" className="scroll-mt-16 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
              Progress Matrix &amp; Recovery Tracker
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
              全量项目进度矩阵与卡点追踪
            </h2>
          </div>
          <p className="text-sm tabular-nums text-apple-inkSecondary dark:text-apple-darkInkSecondary">
            当前显示{' '}
            <span className="font-semibold text-apple-ink dark:text-apple-darkInk">
              {filteredProjects.length}
            </span>{' '}
            / {projects.length} 个项目
          </p>
        </div>

        {/* Apple Filter & Search Toolbar */}
        <div className="apple-card mb-6 space-y-4 rounded-bento p-4 sm:p-5">
          {/* Row 1: Instant Search & Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-inkTertiary" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索项目名、研究方向、技术栈、里程碑或重启卡点…（按 / 快速聚焦）"
                aria-label="搜索项目"
                className="w-full rounded-xl border border-black/[0.08] bg-apple-canvas py-2.5 pl-10 pr-9 text-sm text-apple-ink placeholder:text-apple-inkTertiary focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 dark:border-white/[0.1] dark:bg-black/55 dark:text-apple-darkInk dark:focus:border-apple-blueDark dark:focus:ring-apple-blueDark/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清空搜索"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-apple-inkTertiary hover:bg-black/[0.06] hover:text-apple-ink dark:hover:bg-white/[0.1] dark:hover:text-apple-darkInk"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-apple-inkTertiary" />
              <label htmlFor="project-sort" className="sr-only">
                排序方式
              </label>
              <select
                id="project-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="rounded-xl border border-black/[0.08] bg-apple-canvas px-3 py-2 text-xs font-medium text-apple-ink focus:border-apple-blue focus:outline-none dark:border-white/[0.1] dark:bg-black/55 dark:text-apple-darkInk"
              >
                <option value="priority">按推荐优先级</option>
                <option value="progress">按完成度排序</option>
                <option value="updated">按最近更新</option>
              </select>
            </div>
          </div>

          {/* Row 2: Apple Segmented Control (Status) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.08]">
            <div
              role="tablist"
              aria-label="按项目状态筛选"
              className="inline-flex flex-wrap items-center gap-1 rounded-[14px] bg-apple-canvas p-1 dark:bg-black/60"
            >
              {STATUS_FILTER_TABS.map((tab) => {
                const active = selectedStatus === tab.key;
                const isPausedTab = tab.key === 'paused';
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectStatus(tab.key)}
                    className={`rounded-[10px] px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? isPausedTab
                          ? 'bg-amber-500 text-white shadow-sm dark:bg-amber-400 dark:text-black'
                          : 'bg-white text-apple-ink shadow-sm dark:bg-apple-darkElevated dark:text-apple-darkInk'
                        : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-1.5 text-[11px] tabular-nums ${
                        active ? 'opacity-85' : 'opacity-60'
                      }`}
                    >
                      {statusCounts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-apple-blue transition-colors hover:bg-apple-blue/10 dark:text-apple-blueDark dark:hover:bg-apple-blueDark/15"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重置筛选
              </button>
            )}
          </div>

          {/* Row 3: Four Domain Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                  : 'border border-black/[0.07] bg-white text-apple-inkSecondary hover:border-black/[0.15] hover:text-apple-ink dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary dark:hover:border-white/[0.2] dark:hover:text-apple-darkInk'
              }`}
            >
              全部领域
              <span className="ml-1.5 text-[11px] tabular-nums opacity-70">
                {categoryCounts.all}
              </span>
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                      : 'border border-black/[0.07] bg-white text-apple-inkSecondary hover:border-black/[0.15] hover:text-apple-ink dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary dark:hover:border-white/[0.2] dark:hover:text-apple-darkInk'
                  }`}
                >
                  {cat.name}
                  <span className="ml-1.5 text-[11px] tabular-nums opacity-70">
                    {categoryCounts[cat.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated Paused Projects Recovery Callout when viewing Paused */}
        {selectedStatus === 'paused' && pausedQueue.length > 0 && (
          <div className="mb-6 rounded-bento border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.08] via-orange-500/[0.03] to-white p-5 dark:border-amber-400/25 dark:from-amber-400/[0.1] dark:via-orange-500/[0.04] dark:to-[#151517]">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                  <PauseCircle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    搁置项目重启追踪台（按距离收官从近到远排序）
                  </h3>
                  <p className="mt-0.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    共 {pausedQueue.length} 个暂停项目，平均完成度{' '}
                    <span className="font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                      {Math.round(
                        pausedQueue.reduce((s, p) => s + p.progress, 0) /
                          pausedQueue.length
                      )}
                      %
                    </span>
                    ——进入重启中枢可横向对比全部停滞原因与入口文件。
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateRoadmap}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 dark:bg-amber-400 dark:text-black"
              >
                打开横向对比工作台
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {pausedQueue.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenDetailPage(item.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-white/90 px-3 py-1.5 text-xs font-medium text-apple-ink shadow-sm transition-all hover:border-amber-500/45 hover:bg-white dark:border-amber-400/20 dark:bg-black/50 dark:text-apple-darkInk dark:hover:border-amber-400/45"
                >
                  <span className="font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                    {item.progress}%
                  </span>
                  <span>{item.title}</span>
                  <ArrowUpRight className="h-3 w-3 text-apple-inkTertiary" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="apple-card flex flex-col items-center justify-center rounded-bento px-6 py-16 text-center">
            <p className="text-base font-semibold text-apple-ink dark:text-apple-darkInk">
              未找到匹配的项目
            </p>
            <p className="mt-1.5 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              尝试调整搜索关键词、切换领域标签或重置状态筛选。
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-apple-blue px-4 py-2 text-xs font-medium text-white hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black"
            >
              显示全部项目
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => {
              const isPaused = project.status === 'paused';
              const isActive = project.status === 'active';
              const repoInfo = getRepoVisibilityLabel(
                project.repoVisibility,
                Boolean(project.repoUrl)
              );

              return (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenDetailPage(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenDetailPage(project.id);
                    }
                  }}
                  className={`apple-card apple-card-interactive group flex cursor-pointer flex-col justify-between rounded-bento p-5 text-left focus:outline-none focus:ring-2 focus:ring-apple-blue/40 ${
                    isPaused
                      ? 'ring-1 ring-amber-500/20 dark:ring-amber-400/20'
                      : ''
                  }`}
                >
                  <div className="w-full">
                    {/* Top badges */}
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                        {project.categoryName}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>

                    {/* Title + arrow */}
                    <div className="mt-3.5 flex items-start justify-between gap-2">
                      <h3 className="text-[17px] font-semibold leading-snug tracking-tight text-apple-ink transition-colors group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-apple-inkTertiary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-apple-blue dark:group-hover:text-apple-blueDark" />
                    </div>

                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {project.subtitle}
                    </p>

                    {/* Compact Metrics Strip (up to 2) */}
                    {project.metrics.length > 0 && (
                      <div className="mt-3.5 grid grid-cols-2 gap-2">
                        {project.metrics.slice(0, 2).map((metric) => (
                          <div
                            key={metric.label}
                            className="rounded-xl bg-apple-canvas px-3 py-2 dark:bg-black/45"
                          >
                            <p className="truncate text-[10px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                              {metric.label}
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                              {metric.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Mini Milestone Checklist Preview */}
                    {project.milestones.length > 0 && (
                      <div className="mt-3.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-apple-inkTertiary">
                          <span>里程碑进展</span>
                          <span className="tabular-nums font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {project.completedMilestones}/{project.totalMilestones}{' '}
                            已完成
                          </span>
                        </div>
                        <div className="space-y-1">
                          {project.milestones.slice(0, 3).map((ms, idx) => (
                            <div
                              key={`${ms.title}-${idx}`}
                              className="flex items-center gap-1.5 text-[11px]"
                            >
                              {ms.done ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-[#30D158]" />
                              ) : ms.current ? (
                                <Disc
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isPaused
                                      ? 'text-amber-500 dark:text-amber-400'
                                      : 'text-apple-blue dark:text-apple-blueDark'
                                  }`}
                                />
                              ) : (
                                <Circle className="h-3.5 w-3.5 shrink-0 text-apple-inkTertiary/60" />
                              )}
                              <span
                                className={`truncate ${
                                  ms.done
                                    ? 'text-apple-inkSecondary dark:text-apple-darkInkSecondary'
                                    : ms.current
                                      ? 'font-medium text-apple-ink dark:text-apple-darkInk'
                                      : 'text-apple-inkTertiary'
                                }`}
                              >
                                {ms.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Highlighted Blocker / Resume Point for Paused & Active */}
                    {isPaused && project.nextStepOrBlocker && (
                      <div className="mt-3.5 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2.5 dark:border-amber-400/20 dark:bg-amber-400/[0.09]">
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                          <AlertCircle className="h-3 w-3" />
                          中止卡点 · 下一步重启入口
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-apple-ink dark:text-apple-darkInk">
                          {project.nextStepOrBlocker}
                        </p>
                      </div>
                    )}

                    {isActive && project.nextStepOrBlocker && (
                      <div className="mt-3.5 rounded-xl border border-[#0071E3]/15 bg-[#0071E3]/[0.05] px-3 py-2 dark:border-[#2997FF]/20 dark:bg-[#2997FF]/[0.08]">
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-apple-blue dark:text-apple-blueDark">
                          <Compass className="h-3 w-3" />
                          当前推进目标
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          {project.nextStepOrBlocker}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Progress + Repo + Deep Page CTA */}
                  <div className="mt-4 w-full space-y-3 border-t border-black/[0.05] pt-3.5 dark:border-white/[0.07]">
                    <ProgressBar
                      progress={project.progress}
                      status={project.status}
                    />

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {project.repoUrl ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              repoInfo.isPrivate
                                ? 'bg-purple-600/12 text-purple-700 dark:bg-purple-400/20 dark:text-purple-300'
                                : 'bg-apple-ink/90 text-white dark:bg-white/90 dark:text-black'
                            }`}
                          >
                            {repoInfo.isPrivate ? (
                              <Lock className="h-2.5 w-2.5" />
                            ) : (
                              <Github className="h-2.5 w-2.5" />
                            )}
                            {repoInfo.short}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10.5px] text-apple-inkTertiary">
                            <FolderGit2 className="h-3 w-3" />
                            本地就绪
                          </span>
                        )}
                        <span className="text-[10.5px] tabular-nums text-apple-inkTertiary">
                          · {project.updatedAt}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickPreview(project);
                          }}
                          title="速览摘要弹窗"
                          className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] font-medium text-apple-inkSecondary transition-colors hover:bg-black/[0.03] hover:text-apple-ink dark:border-white/[0.1] dark:bg-black/40 dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
                        >
                          <Eye className="h-3 w-3" />
                          速览
                        </button>
                        <span className="inline-flex items-center gap-1 rounded-full bg-apple-blue/10 px-2.5 py-1 text-[11px] font-semibold text-apple-blue transition-colors group-hover:bg-apple-blue group-hover:text-white dark:bg-apple-blueDark/15 dark:text-apple-blueDark dark:group-hover:bg-apple-blueDark dark:group-hover:text-black">
                          深度专页
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
