import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { STATUS_FILTER_ORDER, STATUS_META } from '../lib/loadSiteData';
import type { NormalizedProjectItem, ProjectStatus } from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface ProjectMatrixProps {
  projects: NormalizedProjectItem[];
  onSelectProject: (project: NormalizedProjectItem) => void;
}

type SortKey = 'priority' | 'progress' | 'updated';

export const ProjectMatrix: React.FC<ProjectMatrixProps> = ({
  projects,
  onSelectProject,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('全部');
  const [selectedStatus, setSelectedStatus] = useState<'all' | ProjectStatus>(
    'all'
  );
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

  const domains = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.domain) set.add(p.domain);
    });
    return ['全部', ...Array.from(set)];
  }, [projects]);

  const statusCounts = useMemo(() => {
    const counts: Record<'all' | ProjectStatus, number> = {
      all: projects.length,
      active: 0,
      milestone_done: 0,
      paused: 0,
      archived: 0,
    };
    projects.forEach((p) => {
      counts[p.status] += 1;
    });
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    const list = projects.filter((project) => {
      if (selectedDomain !== '全部' && project.domain !== selectedDomain) {
        return false;
      }
      if (selectedStatus !== 'all' && project.status !== selectedStatus) {
        return false;
      }
      if (!keyword) return true;

      const haystack = [
        project.name,
        project.tagline,
        project.summary,
        project.domain,
        ...project.techStack,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(keyword);
    });

    return [...list].sort((a, b) => {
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
  }, [projects, selectedDomain, selectedStatus, query, sortBy]);

  const hasFilters =
    selectedDomain !== '全部' || selectedStatus !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setSelectedDomain('全部');
    setSelectedStatus('all');
    setQuery('');
  };

  return (
    <section id="projects" className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
              Progress Matrix
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
              全量项目进度矩阵
            </h2>
          </div>
          <p className="text-sm tabular-nums text-apple-inkSecondary dark:text-apple-darkInkSecondary">
            显示 {filteredProjects.length} / {projects.length} 个项目
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="apple-card mb-6 space-y-4 rounded-bento p-4 sm:p-5">
          {/* Row 1: Search & Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-inkTertiary" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索项目名称、简介、领域或技术栈…（按 / 快速聚焦）"
                aria-label="搜索项目"
                className="w-full rounded-xl border border-black/[0.08] bg-apple-canvas py-2.5 pl-10 pr-9 text-sm text-apple-ink placeholder:text-apple-inkTertiary focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 dark:border-white/[0.1] dark:bg-black/50 dark:text-apple-darkInk dark:focus:border-apple-blueDark dark:focus:ring-apple-blueDark/25"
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
                className="rounded-xl border border-black/[0.08] bg-apple-canvas px-3 py-2 text-xs font-medium text-apple-ink focus:border-apple-blue focus:outline-none dark:border-white/[0.1] dark:bg-black/50 dark:text-apple-darkInk"
              >
                <option value="priority">按推荐优先级</option>
                <option value="progress">按完成进度</option>
                <option value="updated">按最近更新</option>
              </select>
            </div>
          </div>

          {/* Row 2: Status Segmented Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.08]">
            <div
              role="tablist"
              aria-label="按项目状态筛选"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-apple-canvas p-1 dark:bg-black/50"
            >
              {STATUS_FILTER_ORDER.map((statusKey) => {
                const active = selectedStatus === statusKey;
                const label =
                  statusKey === 'all' ? '全部状态' : STATUS_META[statusKey].label;
                return (
                  <button
                    key={statusKey}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedStatus(statusKey)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-apple-ink shadow-sm dark:bg-apple-darkElevated dark:text-apple-darkInk'
                        : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk'
                    }`}
                  >
                    {label}
                    <span className="ml-1.5 text-[11px] tabular-nums opacity-65">
                      {statusCounts[statusKey]}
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

          {/* Row 3: Domain Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {domains.map((domain) => {
              const active = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  onClick={() => setSelectedDomain(domain)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                      : 'border border-black/[0.07] bg-white text-apple-inkSecondary hover:border-black/[0.15] hover:text-apple-ink dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary dark:hover:border-white/[0.2] dark:hover:text-apple-darkInk'
                  }`}
                >
                  {domain}
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="apple-card flex flex-col items-center justify-center rounded-bento px-6 py-16 text-center">
            <p className="text-base font-semibold text-apple-ink dark:text-apple-darkInk">
              未找到匹配的项目
            </p>
            <p className="mt-1.5 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              尝试调整关键词、切换领域标签或重置状态筛选条件。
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
            {filteredProjects.map((project, idx) => (
              <motion.button
                key={project.id}
                type="button"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(idx * 0.03, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onSelectProject(project)}
                className="apple-card apple-card-interactive group flex flex-col justify-between rounded-bento p-5 text-left"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                      {project.domain}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-apple-ink transition-colors group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                      {project.name}
                    </h3>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-apple-inkTertiary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-apple-blue dark:group-hover:text-apple-blueDark" />
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {project.tagline}
                  </p>

                  {/* Highlight First Metric if present */}
                  {project.metrics[0] && (
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-apple-canvas px-3 py-2 text-xs dark:bg-black/40">
                      <span className="text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                        {project.metrics[0].label}
                      </span>
                      <span className="font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                        {project.metrics[0].value}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-3 pt-1">
                  <ProgressBar
                    progress={project.progress}
                    status={project.status}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {project.techStack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.techStack.length > 3 && (
                        <span className="rounded-md px-1.5 py-0.5 text-[11px] text-apple-inkTertiary">
                          +{project.techStack.length - 3}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-apple-inkTertiary">
                      {project.updatedAt}
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
