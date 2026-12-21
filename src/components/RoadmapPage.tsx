import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Compass,
  FileCode2,
  Flame,
  LayoutGrid,
  Milestone,
  PauseCircle,
  Table as TableIcon,
} from 'lucide-react';
import { STATUS_META } from '../lib/loadSiteData';
import type {
  CategoryInfo,
  NormalizedProjectItem,
  ProjectStatus,
} from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { ProgressRing } from './ProgressRing';
import { StatusBadge } from './StatusBadge';

interface RoadmapPageProps {
  categories: CategoryInfo[];
  projects: NormalizedProjectItem[];
  onSelectProject: (projectId: string) => void;
}

const STAGE_ORDER: ProjectStatus[] = [
  'active',
  'paused',
  'milestone',
  'completed',
  'archived',
];

function toMonthKey(dateStr: string): string {
  const m = (dateStr || '').trim().match(/^(\d{4}-\d{2})/);
  return m ? m[1] : dateStr || '未归类';
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  categories,
  projects,
  onSelectProject,
}) => {
  const [workbenchMode, setWorkbenchMode] = useState<'cards' | 'table'>(
    'cards'
  );
  const [timelineCategory, setTimelineCategory] = useState<string>('all');

  const stageStats = useMemo(() => {
    const total = projects.length || 1;
    return STAGE_ORDER.map((status) => {
      const items = projects.filter((p) => p.status === status);
      const avg =
        items.length > 0
          ? Math.round(
              items.reduce((acc, p) => acc + p.progress, 0) / items.length
            )
          : 0;
      return {
        status,
        meta: STATUS_META[status],
        items,
        count: items.length,
        sharePct: Math.round((items.length / total) * 100),
        avgProgress: avg,
      };
    });
  }, [projects]);

  const pausedProjects = useMemo(
    () =>
      projects
        .filter((p) => p.status === 'paused')
        .sort((a, b) => b.progress - a.progress),
    [projects]
  );

  const avgPausedProgress = useMemo(() => {
    if (pausedProjects.length === 0) return 0;
    return Math.round(
      pausedProjects.reduce((sum, p) => sum + p.progress, 0) /
        pausedProjects.length
    );
  }, [pausedProjects]);

  const monthlyGroups = useMemo(() => {
    const filtered =
      timelineCategory === 'all'
        ? projects
        : projects.filter((p) => p.category === timelineCategory);

    const map = new Map<string, NormalizedProjectItem[]>();
    for (const p of filtered) {
      const key = toMonthKey(p.updatedAt);
      const bucket = map.get(key) ?? [];
      bucket.push(p);
      map.set(key, bucket);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([month, items]) => ({
        month,
        items: [...items].sort(
          (a, b) =>
            STATUS_META[a.status].order - STATUS_META[b.status].order ||
            b.progress - a.progress
        ),
      }));
  }, [projects, timelineCategory]);

  return (
    <div className="pb-16 pt-8 sm:pt-11">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ============================================================== */}
        {/* Page Header                                                    */}
        {/* ============================================================== */}
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/[0.08] px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.12] dark:text-amber-300">
            <Milestone className="h-3.5 w-3.5" />
            Evolution &amp; Restart Command Center
          </div>
          <h1 className="apple-headline-gradient mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            全局演进路线与搁置重启中枢
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-apple-inkSecondary sm:text-base dark:text-apple-darkInkSecondary">
            一屏总览全部 {projects.length} 个科研与工程项目的生命周期阶段分布，横向拆解{' '}
            {pausedProjects.length}{' '}
            个待重启项目的精确停滞坐标、首选入口文件与下一步收官动作，并按月份追踪研发演进轨迹。
          </p>
        </div>

        {/* ============================================================== */}
        {/* Section 1: Cross-Project Phase Distribution Board              */}
        {/* ============================================================== */}
        <section className="mt-8">
          <div className="apple-card rounded-bento p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  Portfolio Phase Distribution
                </p>
                <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                  跨项目阶段分布看板
                </h2>
              </div>
              <span className="text-xs tabular-nums text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                全局平均完成度{' '}
                <strong className="font-semibold text-apple-ink dark:text-apple-darkInk">
                  {projects.length
                    ? Math.round(
                        projects.reduce((s, p) => s + p.progress, 0) /
                          projects.length
                      )
                    : 0}
                  %
                </strong>
              </span>
            </div>

            {/* Proportional Multi-Segment Bar */}
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
              {stageStats.map(
                (st) =>
                  st.count > 0 && (
                    <div
                      key={st.status}
                      title={`${st.meta.label}: ${st.count} 项 (${st.sharePct}%)`}
                      className={`h-full transition-all duration-500 ${st.meta.barClass}`}
                      style={{ width: `${(st.count / (projects.length || 1)) * 100}%` }}
                    />
                  )
              )}
            </div>

            {/* 5 Stage Cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {stageStats.map((st) => (
                <div
                  key={st.status}
                  className="rounded-2xl border border-black/[0.05] bg-apple-canvas/75 p-4 dark:border-white/[0.07] dark:bg-black/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      <span className={`h-2 w-2 rounded-full ${st.meta.dotClass}`} />
                      {st.meta.label}
                    </span>
                    <span className="text-[11px] tabular-nums text-apple-inkTertiary">
                      {st.sharePct}%
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                    {st.count}
                    <span className="ml-1 text-xs font-normal text-apple-inkTertiary">
                      项
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] tabular-nums text-apple-inkTertiary">
                    平均进度 {st.avgProgress}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* Section 2: 5 Paused Projects Deep Restart Comparison Workbench */}
        {/* ============================================================== */}
        <section className="mt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                <PauseCircle className="h-3.5 w-3.5" />
                Paused Projects Restart Workbench
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
                {pausedProjects.length} 个搁置待重启项目横向对比工作台
              </h2>
              <p className="mt-1 text-xs text-apple-inkSecondary sm:text-sm dark:text-apple-darkInkSecondary">
                按距离收官从近到远排序（平均完成度{' '}
                <span className="font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                  {avgPausedProgress}%
                </span>
                ）——直接对照停滞原因、重拾入口文件与收口行动清单。
              </p>
            </div>

            {/* Cards / Table Mode Toggle */}
            <div className="inline-flex w-fit items-center gap-1 rounded-full border border-black/[0.07] bg-white p-1 dark:border-white/[0.1] dark:bg-apple-darkSurface">
              <button
                type="button"
                onClick={() => setWorkbenchMode('cards')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  workbenchMode === 'cards'
                    ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                    : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                深度对比卡
              </button>
              <button
                type="button"
                onClick={() => setWorkbenchMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  workbenchMode === 'table'
                    ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                    : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" />
                横向总表
              </button>
            </div>
          </div>

          {pausedProjects.length === 0 ? (
            <div className="apple-card mt-6 rounded-bento p-10 text-center">
              <p className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                当前没有处于搁置状态的项目
              </p>
            </div>
          ) : workbenchMode === 'table' ? (
            <div className="apple-card mt-6 overflow-hidden rounded-bento">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/[0.07] bg-amber-500/[0.06] dark:border-white/[0.08] dark:bg-amber-400/[0.08]">
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        项目 / 领域
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        完成度
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        已达成里程碑
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        停滞原因 / 当前卡点
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        重拾首选入口文件
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-apple-ink dark:text-apple-darkInk">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {pausedProjects.map((p) => {
                      const pb = p.deepDossier.actionPlaybook;
                      const firstFile = pb.entryFilesToReadFirst[0];
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-apple-canvas/60 dark:hover:bg-white/[0.03]"
                        >
                          <td className="px-4 py-4 align-top">
                            <p className="font-semibold text-apple-ink dark:text-apple-darkInk">
                              {p.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-apple-inkTertiary">
                              {p.categoryName} · {p.updatedAt}
                            </p>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <span className="text-base font-semibold tabular-nums text-amber-700 dark:text-amber-300">
                              {p.progress}%
                            </span>
                            <p className="text-[11px] tabular-nums text-apple-inkTertiary">
                              {p.completedMilestones}/{p.totalMilestones} 里程碑
                            </p>
                          </td>
                          <td className="max-w-[200px] px-4 py-4 align-top">
                            <ul className="space-y-1">
                              {p.milestones
                                .filter((m) => m.done)
                                .map((m, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-1 text-[11.5px] text-apple-inkSecondary dark:text-apple-darkInkSecondary"
                                  >
                                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                                    <span>{m.title}</span>
                                  </li>
                                ))}
                            </ul>
                          </td>
                          <td className="max-w-[260px] px-4 py-4 align-top leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {p.nextStepOrBlocker || pb.currentStateDiagnosis}
                          </td>
                          <td className="max-w-[200px] px-4 py-4 align-top">
                            {firstFile ? (
                              <div>
                                <code className="rounded bg-black/[0.05] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-apple-blue dark:bg-white/[0.08] dark:text-apple-blueDark">
                                  {firstFile.path}
                                </code>
                                <p className="mt-1 text-[11px] text-apple-inkTertiary">
                                  {firstFile.reason}
                                </p>
                              </div>
                            ) : (
                              <span className="text-apple-inkTertiary">—</span>
                            )}
                          </td>
                          <td className="px-4 py-4 align-top">
                            <button
                              type="button"
                              onClick={() => onSelectProject(p.id)}
                              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-apple-ink px-3 py-1.5 text-[11px] font-medium text-white hover:opacity-90 dark:bg-white dark:text-black"
                            >
                              深度专页
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {pausedProjects.map((project, rankIdx) => {
                const pb = project.deepDossier.actionPlaybook;
                const doneMilestones = project.milestones.filter((m) => m.done);
                return (
                  <div
                    key={project.id}
                    className="apple-card overflow-hidden rounded-bento border-amber-500/20 p-5 sm:p-6 dark:border-amber-400/20"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      {/* Left Identity & Progress */}
                      <div className="flex items-start gap-4 lg:w-[300px] lg:shrink-0">
                        <ProgressRing
                          progress={project.progress}
                          status={project.status}
                          size={60}
                          strokeWidth={4.5}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                              重启优先级 #{rankIdx + 1}
                            </span>
                            <span className="text-[11px] text-apple-inkTertiary">
                              {project.categoryName}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                            {project.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {project.subtitle}
                          </p>
                          <p className="mt-2 inline-flex items-center gap-1 text-[11px] tabular-nums text-apple-inkTertiary">
                            <Calendar className="h-3 w-3" />
                            最后活跃：{project.updatedAt} · 已完成{' '}
                            {project.completedMilestones}/{project.totalMilestones}{' '}
                            项里程碑
                          </p>
                        </div>
                      </div>

                      {/* Middle: Achieved Milestones + Stop Reason + Entry File + Checklist */}
                      <div className="grid flex-1 grid-cols-1 gap-3.5 md:grid-cols-3">
                        {/* Achieved Milestones */}
                        <div className="rounded-2xl border border-black/[0.05] bg-apple-canvas/75 p-3.5 dark:border-white/[0.07] dark:bg-black/45">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#30D158]">
                            已达成里程碑 ({doneMilestones.length})
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {doneMilestones.map((ms, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-1.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-[#30D158]" />
                                <span>{ms.title}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Blocker / Stop Diagnosis */}
                        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5 dark:border-amber-400/20 dark:bg-amber-400/[0.08]">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            <AlertCircle className="h-3.5 w-3.5" />
                            停滞原因与精确坐标
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-apple-ink dark:text-apple-darkInk">
                            {pb.currentStateDiagnosis || project.nextStepOrBlocker}
                          </p>
                        </div>

                        {/* First Entry File & Next Actions */}
                        <div className="rounded-2xl border border-black/[0.05] bg-apple-canvas/75 p-3.5 dark:border-white/[0.07] dark:bg-black/45">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-apple-blue dark:text-apple-blueDark">
                            <Compass className="h-3.5 w-3.5" />
                            重拾第一步与行动清单
                          </p>
                          {pb.entryFilesToReadFirst[0] && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <FileCode2 className="h-3.5 w-3.5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
                              <code className="truncate rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-apple-ink dark:bg-black/60 dark:text-apple-darkInk">
                                {pb.entryFilesToReadFirst[0].path}
                              </code>
                            </div>
                          )}
                          <ul className="mt-2 space-y-1">
                            {pb.nextActionChecklist
                              .filter((c) => !c.done)
                              .slice(0, 2)
                              .map((chk, idx) => (
                                <li
                                  key={idx}
                                  className="line-clamp-2 text-[11.5px] leading-snug text-apple-inkSecondary dark:text-apple-darkInkSecondary"
                                >
                                  • {chk.task}
                                </li>
                              ))}
                          </ul>
                        </div>
                      </div>

                      {/* Right Action Button */}
                      <div className="flex shrink-0 items-center lg:flex-col lg:items-end lg:justify-center">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-[#0077ED] active:scale-[0.98] dark:bg-apple-blueDark dark:text-black"
                        >
                          进入重启专页
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ============================================================== */}
        {/* Section 3: Global Monthly R&D Evolution Timeline               */}
        {/* ============================================================== */}
        <section className="mt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
                <Flame className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                Monthly R&amp;D Timeline
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
                全局按月研发演进时间轴
              </h2>
            </div>

            {/* Domain Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTimelineCategory('all')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  timelineCategory === 'all'
                    ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                    : 'border border-black/[0.08] bg-white text-apple-inkSecondary dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary'
                }`}
              >
                全部领域
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTimelineCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    timelineCategory === cat.id
                      ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                      : 'border border-black/[0.08] bg-white text-apple-inkSecondary dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-7 space-y-8 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-black/[0.08] dark:before:bg-white/[0.1]">
            {monthlyGroups.map((group) => (
              <div key={group.month} className="relative pl-11">
                {/* Month Dot */}
                <span className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0071E3]/35 bg-white text-apple-blue shadow-sm dark:border-[#2997FF]/40 dark:bg-apple-darkSurface dark:text-apple-blueDark">
                  <Calendar className="h-3.5 w-3.5" />
                </span>

                <div className="flex items-center gap-2.5">
                  <h3 className="font-mono text-base font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                    {group.month}
                  </h3>
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                    {group.items.length} 个项目更新
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {group.items.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectProject(p.id)}
                      className="apple-card apple-card-interactive group flex flex-col justify-between rounded-2xl p-4 text-left"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-apple-inkTertiary">
                            {p.categoryName}
                          </span>
                          <StatusBadge status={p.status} />
                        </div>
                        <div className="mt-2 flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                            {p.title}
                          </h4>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-apple-inkTertiary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-apple-blue" />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          {p.subtitle}
                        </p>
                      </div>

                      <div className="mt-3.5">
                        <ProgressBar
                          progress={p.progress}
                          status={p.status}
                          labelText={`进度 · ${p.completedMilestones}/${p.totalMilestones} 里程碑`}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
