import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Cpu,
  Flame,
  FolderGit2,
  Globe,
  Layers,
  Lightbulb,
  Lock,
  MessageSquareText,
  Rocket,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  IDEA_STATUS_FILTER_TABS,
  IDEA_STATUS_META,
} from '../lib/loadSiteData';
import type {
  CategoryInfo,
  IdeaStatusFilter,
  NormalizedIdeaItem,
} from '../types/portfolio';
import {
  IdeaMaturityBar,
  IdeaMaturityRing,
  IdeaStatusBadge,
} from './IdeaStatusBadge';

interface IdeasPageProps {
  categories: CategoryInfo[];
  ideas: NormalizedIdeaItem[];
  updatedAt: string;
  onSelectIdea: (ideaId: string) => void;
  onSelectProject: (projectId: string) => void;
}

type IdeaSortKey = 'updatedAt' | 'maturity' | 'rounds';

export const IdeasPage: React.FC<IdeasPageProps> = ({
  categories,
  ideas,
  updatedAt,
  onSelectIdea,
  onSelectProject,
}) => {
  const [statusFilter, setStatusFilter] = useState<IdeaStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<IdeaSortKey>('updatedAt');

  const stats = useMemo(() => {
    const total = ideas.length;
    const spark = ideas.filter((i) => i.status === 'spark').length;
    const exploring = ideas.filter((i) => i.status === 'exploring').length;
    const ready = ideas.filter((i) => i.status === 'ready').length;
    const promoted = ideas.filter((i) => i.status === 'promoted').length;
    const shelved = ideas.filter((i) => i.status === 'shelved').length;
    const totalRounds = ideas.reduce(
      (sum, i) => sum + i.discussionRounds.length,
      0
    );
    return {
      total,
      spark,
      exploring,
      ready,
      promoted,
      shelved,
      totalRounds,
    };
  }, [ideas]);

  const statusCounts = useMemo<Record<IdeaStatusFilter, number>>(
    () => ({
      all: stats.total,
      spark: stats.spark,
      exploring: stats.exploring,
      ready: stats.ready,
      promoted: stats.promoted,
      shelved: stats.shelved,
    }),
    [stats]
  );

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const idea of ideas) {
      for (const tag of idea.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [ideas]);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = ideas.filter((idea) => {
      if (statusFilter !== 'all' && idea.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && idea.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        idea.title,
        idea.titleEn ?? '',
        idea.subtitle,
        idea.summary,
        idea.coreHypothesis,
        idea.sparkOrigin,
        idea.discussedWith,
        ...idea.tags,
        ...idea.painPoints,
        ...idea.proposedPlan.architectureModules.map(
          (m) => `${m.name} ${m.role} ${m.keyMechanism}`
        ),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'maturity') {
        return (
          b.maturity - a.maturity || b.updatedAt.localeCompare(a.updatedAt)
        );
      }
      if (sortBy === 'rounds') {
        return (
          b.discussionRounds.length - a.discussionRounds.length ||
          b.maturity - a.maturity
        );
      }
      return (
        b.updatedAt.localeCompare(a.updatedAt) ||
        IDEA_STATUS_META[a.status].order - IDEA_STATUS_META[b.status].order ||
        b.maturity - a.maturity
      );
    });
  }, [ideas, statusFilter, categoryFilter, searchQuery, sortBy]);

  return (
    <div className="pb-16 pt-8 sm:pt-11">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ================================================================ */}
        {/* Page Header                                                      */}
        {/* ================================================================ */}
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0071E3]/20 bg-[#0071E3]/[0.08] px-3 py-1 text-xs font-semibold text-apple-blue dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.14] dark:text-apple-blueDark">
            <Lightbulb className="h-3.5 w-3.5" />
            Idea Incubation &amp; Formal Promotion Vault · 更新于 {updatedAt}
          </div>

          <h1 className="apple-headline-gradient mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            想法孵化池与前沿课题推演库
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-apple-inkSecondary sm:text-base dark:text-apple-darkInkSecondary">
            在正式建仓立项之前，系统化沉淀与「随便问」展开的每一轮前沿科研头脑风暴——从原始灵感触发点、核心假设、五大架构模块拆解到 MVP 最小可行验证清单。当方案推演成熟后，可通过标准 CLI 接口一键转化为正式项目并生成全屏深度档案。
          </p>
        </div>

        {/* ================================================================ */}
        {/* Top Telemetry Summary (4 Interactive Apple Stat Capsules)        */}
        {/* ================================================================ */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="apple-card apple-card-interactive flex flex-col justify-between rounded-[22px] p-4 text-left sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                孵化池总课题
              </span>
              <Layers className="h-4 w-4 text-apple-inkSecondary dark:text-apple-darkInkSecondary" />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-apple-ink dark:text-apple-darkInk">
              {stats.total}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
              累计 {stats.totalRounds} 轮深度讨论纪要
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('exploring')}
            className="apple-card apple-card-interactive flex flex-col justify-between rounded-[22px] p-4 text-left sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                深化推演中
              </span>
              <Flame className="h-4 w-4 text-apple-blue dark:text-apple-blueDark" />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-apple-blue dark:text-apple-blueDark">
              {stats.exploring}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
              另有 {stats.spark} 项灵感初现待展开
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('ready')}
            className="apple-card apple-card-interactive flex flex-col justify-between rounded-[22px] p-4 text-left sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                方案成熟待立项
              </span>
              <Rocket className="h-4 w-4 text-amber-500 dark:text-amber-400" />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-amber-600 dark:text-amber-400">
              {stats.ready}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
              预设仓库与 MVP 实验清单就绪
            </p>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('promoted')}
            className="apple-card apple-card-interactive flex flex-col justify-between rounded-[22px] p-4 text-left sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                已转正式项目
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-[#30D158]" />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-emerald-600 dark:text-[#30D158]">
              {stats.promoted}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
              灵感推演 ↔ 正式档案双向回链
            </p>
          </button>
        </div>

        {/* ================================================================ */}
        {/* Filter & Search Control Deck                                     */}
        {/* ================================================================ */}
        <section className="mt-7">
          <div className="apple-card rounded-bento p-5 sm:p-6">
            {/* Row 1: Status Tabs + Sort Toggle */}
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div
                role="tablist"
                aria-label="按想法状态筛选"
                className="flex flex-wrap items-center gap-1.5"
              >
                {IDEA_STATUS_FILTER_TABS.map((tab) => {
                  const active = statusFilter === tab.key;
                  const count = statusCounts[tab.key];
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'bg-apple-ink text-white shadow-sm dark:bg-white dark:text-black'
                          : 'bg-black/[0.04] text-apple-inkSecondary hover:bg-black/[0.08] hover:text-apple-ink dark:bg-white/[0.06] dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.12] dark:hover:text-apple-darkInk'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums ${
                          active
                            ? 'bg-white/20 text-white dark:bg-black/15 dark:text-black'
                            : 'bg-black/[0.06] text-apple-inkTertiary dark:bg-white/[0.1] dark:text-apple-darkInkSecondary'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-apple-inkTertiary" />
                <span className="text-xs text-apple-inkTertiary">排序：</span>
                {(
                  [
                    { key: 'updatedAt', label: '最近更新' },
                    { key: 'maturity', label: '成熟度' },
                    { key: 'rounds', label: '讨论轮次' },
                  ] as Array<{ key: IdeaSortKey; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSortBy(opt.key)}
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                      sortBy === opt.key
                        ? 'bg-apple-blue text-white dark:bg-apple-blueDark dark:text-black'
                        : 'bg-black/[0.04] text-apple-inkSecondary hover:text-apple-ink dark:bg-white/[0.07] dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Domain Category Pills + Keyword Search */}
            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-black/[0.05] pt-4 lg:flex-row lg:items-center dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    categoryFilter === 'all'
                      ? 'bg-[#0071E3]/12 text-apple-blue dark:bg-[#2997FF]/20 dark:text-apple-blueDark'
                      : 'text-apple-inkSecondary hover:bg-black/[0.04] dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.06]'
                  }`}
                >
                  全部四大领域
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      categoryFilter === cat.id
                        ? 'bg-[#0071E3]/12 text-apple-blue dark:bg-[#2997FF]/20 dark:text-apple-blueDark'
                        : 'text-apple-inkSecondary hover:bg-black/[0.04] dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-inkTertiary" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索标题、标签、核心假设或模块…"
                  className="w-full rounded-full border border-black/[0.08] bg-apple-canvas/80 py-1.5 pl-9 pr-8 text-xs text-apple-ink placeholder:text-apple-inkTertiary focus:border-apple-blue focus:bg-white focus:outline-none dark:border-white/[0.12] dark:bg-black/45 dark:text-apple-darkInk dark:focus:border-apple-blueDark"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="清除搜索词"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-apple-inkTertiary hover:text-apple-ink dark:hover:text-apple-darkInk"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Row 3: Quick Tag Chips */}
            {popularTags.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-apple-inkTertiary">
                  高频研究标签：
                </span>
                {popularTags.map((tag) => {
                  const isTagSelected =
                    searchQuery.trim().toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSearchQuery(isTagSelected ? '' : tag)
                      }
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                        isTagSelected
                          ? 'border-apple-blue bg-apple-blue text-white dark:border-apple-blueDark dark:bg-apple-blueDark dark:text-black'
                          : 'border-black/[0.07] bg-white/80 text-apple-inkSecondary hover:border-apple-blue/40 hover:text-apple-blue dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-apple-darkInkSecondary dark:hover:text-apple-blueDark'
                      }`}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================================================ */}
        {/* Idea Bento Cards List                                            */}
        {/* ================================================================ */}
        <section className="mt-7">
          {filteredIdeas.length === 0 ? (
            <div className="apple-card rounded-bento px-6 py-16 text-center">
              <p className="text-base font-semibold text-apple-ink dark:text-apple-darkInk">
                当前筛选条件下暂无匹配想法
              </p>
              <p className="mt-1.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                可尝试重置状态/领域筛选，或通过{' '}
                <code className="rounded bg-black/[0.05] px-1.5 py-0.5 font-mono dark:bg-white/[0.08]">
                  npm run ideas:sync -- --upsert-file &lt;patch.json&gt;
                </code>{' '}
                录入新一轮头脑风暴。
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black"
              >
                重置全部筛选条件
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredIdeas.map((idea) => {
                const totalConclusions = idea.discussionRounds.reduce(
                  (acc, r) => acc + r.keyConclusions.length,
                  0
                );
                const totalOpenQuestions = idea.discussionRounds.reduce(
                  (acc, r) => acc + r.openQuestions.length,
                  0
                );
                const isPromoted =
                  idea.status === 'promoted' &&
                  Boolean(idea.promotion.promotedProjectId);

                return (
                  <article
                    key={idea.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectIdea(idea.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectIdea(idea.id);
                      }
                    }}
                    className="apple-card apple-card-interactive group relative cursor-pointer overflow-hidden rounded-bento p-6 sm:p-7 focus:outline-none focus:ring-2 focus:ring-apple-blue/40"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.055] via-transparent to-purple-500/[0.03] dark:from-[#2997FF]/[0.11] dark:to-purple-400/[0.05]"
                    />

                    <div className="relative z-10">
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-medium text-apple-inkSecondary dark:bg-white/[0.09] dark:text-apple-darkInkSecondary">
                            {idea.categoryName} · {idea.categoryNameEn}
                          </span>
                          <IdeaStatusBadge status={idea.status} size="md" />
                          <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-1 text-xs font-medium text-purple-700 dark:bg-purple-400/15 dark:text-purple-300">
                            <Sparkles className="h-3 w-3" />
                            讨论搭档：{idea.discussedWith}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs tabular-nums text-apple-inkTertiary">
                            <Calendar className="h-3.5 w-3.5" />
                            更新于 {idea.updatedAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="hidden text-right sm:block">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                              Maturity
                            </p>
                            <p className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                              成熟度 {idea.maturity}%
                            </p>
                          </div>
                          <IdeaMaturityRing
                            maturity={idea.maturity}
                            status={idea.status}
                            size={52}
                            strokeWidth={4}
                          />
                        </div>
                      </div>

                      {/* Title & Subtitle */}
                      <div className="mt-4 max-w-4xl">
                        <h2 className="text-2xl font-semibold tracking-tight text-apple-ink transition-colors group-hover:text-apple-blue sm:text-3xl dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                          {idea.title}
                        </h2>
                        {idea.titleEn && (
                          <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-apple-inkTertiary">
                            {idea.titleEn}
                          </p>
                        )}
                        <p className="mt-2.5 text-sm leading-relaxed text-apple-inkSecondary sm:text-base dark:text-apple-darkInkSecondary">
                          {idea.subtitle}
                        </p>
                      </div>

                      {/* Core Hypothesis Summary Box */}
                      <div className="mt-5 rounded-2xl border border-[#0071E3]/15 bg-apple-canvas/85 p-4 sm:p-5 dark:border-[#2997FF]/20 dark:bg-black/45">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-apple-blue dark:text-apple-blueDark">
                          <Lightbulb className="h-3.5 w-3.5" />
                          Core Hypothesis · 核心假设与破局立论
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-apple-ink sm:text-[13.5px] dark:text-apple-darkInk">
                          {idea.coreHypothesis}
                        </p>
                      </div>

                      {/* Architecture Module Pills Preview + Maturity Bar */}
                      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
                        <div className="flex flex-wrap items-center gap-1.5 lg:col-span-8">
                          {idea.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-black/[0.07] bg-white/90 px-2.5 py-1 text-[11.5px] font-medium text-apple-inkSecondary dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="lg:col-span-4">
                          <IdeaMaturityBar
                            maturity={idea.maturity}
                            status={idea.status}
                            labelText="方案推演成熟度"
                          />
                        </div>
                      </div>

                      {/* Bottom Telemetry & Action Footer */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-3 py-1 font-medium dark:bg-white/[0.07]">
                            <MessageSquareText className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                            {idea.discussionRounds.length} 轮讨论 ·{' '}
                            {totalConclusions} 条结论
                            {totalOpenQuestions > 0
                              ? ` · ${totalOpenQuestions} 项待收敛`
                              : ''}
                          </span>

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] px-3 py-1 font-medium dark:bg-white/[0.07]">
                            <Cpu className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400" />
                            {idea.proposedPlan.architectureModules.length}{' '}
                            大架构模块 · {idea.proposedPlan.mvpFirstSteps.length}{' '}
                            步 MVP
                          </span>

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-white/80 px-3 py-1 font-mono text-[11px] text-apple-inkSecondary dark:border-white/[0.1] dark:bg-black/40 dark:text-apple-darkInkSecondary">
                            <FolderGit2 className="h-3.5 w-3.5 text-apple-inkTertiary" />
                            <span>
                              预设仓库: @754717731/{idea.promotion.targetRepoSlug}
                            </span>
                            {idea.promotion.defaultVisibility === 'private' ? (
                              <Lock className="h-3 w-3 text-purple-500" />
                            ) : (
                              <Globe className="h-3 w-3 text-emerald-500" />
                            )}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isPromoted && idea.promotion.promotedProjectId && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProject(
                                  idea.promotion.promotedProjectId!
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:bg-[#30D158]/15 dark:text-[#30D158]"
                            >
                              查看正式项目专页
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all group-hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black dark:group-hover:bg-[#47A6FF]">
                            进入全屏深度推演专页
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
