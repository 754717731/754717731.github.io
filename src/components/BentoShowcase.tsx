import React from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  FolderGit2,
  Github,
  Layers,
  Lock,
  PauseCircle,
} from 'lucide-react';
import { getRepoVisibilityLabel } from '../lib/loadSiteData';
import type {
  AccentTone,
  CategoryInfo,
  NormalizedProjectItem,
} from '../types/portfolio';
import { ProgressRing } from './ProgressRing';
import { StatusBadge } from './StatusBadge';

interface BentoShowcaseProps {
  categories: CategoryInfo[];
  projects: NormalizedProjectItem[];
  onOpenDetailPage: (projectId: string) => void;
  onQuickPreview: (project: NormalizedProjectItem) => void;
  onSelectCategory: (categoryId: string) => void;
}

const ACCENT_WASH: Record<AccentTone, string> = {
  blue: 'from-[#0071E3]/[0.08] via-sky-400/[0.025] to-transparent dark:from-[#2997FF]/[0.14]',
  indigo:
    'from-indigo-500/[0.08] via-blue-400/[0.025] to-transparent dark:from-indigo-400/[0.14]',
  emerald:
    'from-emerald-500/[0.08] via-teal-400/[0.025] to-transparent dark:from-emerald-400/[0.14]',
  amber:
    'from-amber-500/[0.09] via-orange-400/[0.025] to-transparent dark:from-amber-400/[0.14]',
  purple:
    'from-purple-500/[0.08] via-violet-400/[0.025] to-transparent dark:from-purple-400/[0.14]',
  slate:
    'from-slate-500/[0.06] via-zinc-400/[0.02] to-transparent dark:from-slate-400/[0.12]',
};

// Balanced 12-column Bento pattern for 6 flagship tiles + 1 Domain Atlas tile:
// Row 1: 7 + 5 = 12
// Row 2: 4 + 4 + 4 = 12
// Row 3: 7 + 5 = 12 (tile #6 + Domain Atlas)
const BENTO_SPANS = [
  'md:col-span-7',
  'md:col-span-5',
  'md:col-span-4',
  'md:col-span-4',
  'md:col-span-4',
  'md:col-span-7',
];

export const BentoShowcase: React.FC<BentoShowcaseProps> = ({
  categories,
  projects,
  onOpenDetailPage,
  onQuickPreview,
  onSelectCategory,
}) => {
  const featured = projects.filter((p) => p.featured).slice(0, 6);
  const displayFeatured =
    featured.length > 0 ? featured : projects.slice(0, 6);

  const domainStats = categories.map((cat) => {
    const items = projects.filter((p) => p.category === cat.id);
    const avg =
      items.length > 0
        ? Math.round(items.reduce((s, p) => s + p.progress, 0) / items.length)
        : 0;
    const paused = items.filter((p) => p.status === 'paused').length;
    return {
      ...cat,
      count: items.length,
      avgProgress: avg,
      pausedCount: paused,
      sharePct:
        projects.length > 0
          ? Math.round((items.length / projects.length) * 100)
          : 0,
    };
  });

  return (
    <section id="bento" className="py-6 sm:py-9">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
              Featured Bento Showcase
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
              旗舰项目聚焦
            </h2>
          </div>
          <p className="text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
            点击任意卡片直达全屏项目深度专页，也可点击「速览」快速预览摘要
          </p>
        </div>

        {/* 12-column Apple Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 lg:gap-5">
          {displayFeatured.map((project, index) => {
            const colSpan = BENTO_SPANS[index] ?? 'md:col-span-6';
            const isWide = colSpan === 'md:col-span-7';
            const wash = ACCENT_WASH[project.accent ?? 'blue'];
            const heroStat = project.heroMetric ?? {
              value: project.metrics[0]?.value ?? `${project.progress}%`,
              label: project.metrics[0]?.label ?? '当前完成度',
            };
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
                className={`apple-card apple-card-interactive group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-bento p-6 text-left focus:outline-none focus:ring-2 focus:ring-apple-blue/40 ${colSpan}`}
              >
                {/* Soft radial gradient wash */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${wash} opacity-95`}
                />

                <div className="relative z-10 w-full">
                  {/* Top row: Category + Status + ProgressRing */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                        {project.categoryName}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>
                    <ProgressRing
                      progress={project.progress}
                      status={project.status}
                      size={44}
                      strokeWidth={3.25}
                    />
                  </div>

                  {/* Title & Subtitle */}
                  <h3
                    className={`mt-4 font-semibold tracking-tight text-apple-ink transition-colors group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark ${
                      isWide ? 'text-2xl sm:text-[1.65rem]' : 'text-xl'
                    }`}
                  >
                    {project.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {project.subtitle}
                  </p>

                  {/* Hero Big-Number Metric Poster + Secondary Pills */}
                  <div
                    className={`mt-5 flex flex-col gap-3 ${
                      isWide ? 'sm:flex-row sm:items-end sm:justify-between' : ''
                    }`}
                  >
                    <div>
                      <p className="text-2xl font-semibold tracking-tight tabular-nums text-apple-ink sm:text-[1.85rem] dark:text-apple-darkInk">
                        {heroStat.value}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                        {heroStat.label}
                      </p>
                    </div>

                    {isWide && project.metrics.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 sm:max-w-[330px]">
                        {project.metrics.slice(0, 3).map((m) => (
                          <div
                            key={m.label}
                            className="rounded-2xl border border-black/[0.05] bg-apple-canvas/85 px-3 py-2 dark:border-white/[0.07] dark:bg-black/40"
                          >
                            <p className="truncate text-[10px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                              {m.label}
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                              {m.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Paused highlight strip directly on Bento card when paused */}
                  {project.status === 'paused' && project.currentMilestoneTitle && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2 text-[11px] text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/[0.09] dark:text-amber-300">
                      <PauseCircle className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        停在：{project.currentMilestoneTitle}
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom metadata bar */}
                <div className="relative z-10 mt-5 flex w-full flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-3.5 dark:border-white/[0.07]">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {project.techStack.slice(0, isWide ? 3 : 2).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary"
                      >
                        {tech}
                      </span>
                    ))}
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
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickPreview(project);
                      }}
                      title="速览摘要弹窗"
                      className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/80 px-2.5 py-1 text-[11px] font-medium text-apple-inkSecondary transition-colors hover:bg-white hover:text-apple-ink dark:border-white/[0.1] dark:bg-black/40 dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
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
            );
          })}

          {/* 7th Bento Tile: Interactive 4-Domain Research & Engineering Atlas */}
          <div className="apple-card flex flex-col justify-between rounded-bento p-6 md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  <Compass className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                  Domain Atlas
                </span>
                <Layers className="h-4 w-4 text-apple-inkTertiary" />
              </div>

              <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                四大领域版图
              </h3>
              <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                点击任一领域，立即筛选下方全量项目矩阵
              </p>

              <div className="mt-4 space-y-2.5">
                {domainStats.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectCategory(d.id)}
                    className="group block w-full rounded-2xl border border-transparent bg-apple-canvas/75 px-3.5 py-2.5 text-left transition-all hover:border-black/[0.08] hover:bg-apple-canvas dark:bg-black/40 dark:hover:border-white/[0.12] dark:hover:bg-black/60"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                        {d.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-apple-inkTertiary">
                        {d.count} 项 · 均进 {d.avgProgress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1]">
                      <div
                        className="h-full rounded-full bg-apple-ink/80 transition-all duration-500 group-hover:bg-apple-blue dark:bg-white/80 dark:group-hover:bg-apple-blueDark"
                        style={{ width: `${d.sharePct}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-black/[0.05] pt-3 text-[11px] text-apple-inkTertiary dark:border-white/[0.07]">
              <span>覆盖 AI 安全、遥感视觉、Agent 基础设施与硬件</span>
              <span className="tabular-nums font-medium text-apple-ink dark:text-apple-darkInk">
                {projects.length} Total
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
