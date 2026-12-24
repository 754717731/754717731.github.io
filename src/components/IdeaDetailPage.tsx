import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  Cpu,
  FolderGit2,
  Globe,
  HelpCircle,
  Lightbulb,
  Lock,
  MessageSquareText,
  Rocket,
  Share2,
  ShieldAlert,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';
import { IDEA_STATUS_META } from '../lib/loadSiteData';
import type { NormalizedIdeaItem } from '../types/portfolio';
import {
  IdeaMaturityBar,
  IdeaMaturityRing,
  IdeaStatusBadge,
} from './IdeaStatusBadge';

interface IdeaDetailPageProps {
  idea: NormalizedIdeaItem;
  allIdeas: NormalizedIdeaItem[];
  onBackToIdeas: () => void;
  onSelectIdea: (ideaId: string) => void;
  onSelectProject: (projectId: string) => void;
}

const SECTION_ANCHORS = [
  { id: 'idea-sec-hero', label: '立意总览' },
  { id: 'idea-sec-hypothesis', label: '缘起痛点' },
  { id: 'idea-sec-architecture', label: '架构 MVP' },
  { id: 'idea-sec-feasibility', label: '可行性' },
  { id: 'idea-sec-discussions', label: '推演纪要' },
  { id: 'idea-sec-promotion', label: '立项接口' },
] as const;

export const IdeaDetailPage: React.FC<IdeaDetailPageProps> = ({
  idea,
  allIdeas,
  onBackToIdeas,
  onSelectIdea,
  onSelectProject,
}) => {
  const [activeSection, setActiveSection] = useState<string>('idea-sec-hero');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checkedMvp, setCheckedMvp] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveSection('idea-sec-hero');
    setCopiedKey(null);
    setCheckedMvp({});
  }, [idea.id]);

  useEffect(() => {
    const onScroll = () => {
      const offset = 155;
      let current: string = SECTION_ANCHORS[0].id;
      for (const anchor of SECTION_ANCHORS) {
        const el = document.getElementById(anchor.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = anchor.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [idea.id]);

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 122;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setActiveSection(sectionId);
  };

  const targetRepoUrl = `https://github.com/754717731/${idea.promotion.targetRepoSlug}`;
  const promoteCommand = `node scripts/sync_idea.mjs --promote ${idea.id} --repo ${targetRepoUrl} --visibility ${idea.promotion.defaultVisibility} --push`;
  const dryRunPromoteCommand = `node scripts/sync_idea.mjs --promote ${idea.id} --repo ${targetRepoUrl} --visibility ${idea.promotion.defaultVisibility} --dry-run`;
  const appendRoundCommand = `node scripts/sync_idea.mjs --upsert-file round_patch.json --append-round --push`;

  const isPromoted =
    idea.status === 'promoted' && Boolean(idea.promotion.promotedProjectId);

  const statusMeta = IDEA_STATUS_META[idea.status];

  const { prevIdea, nextIdea } = useMemo(() => {
    if (allIdeas.length <= 1) return { prevIdea: null, nextIdea: null };
    const idx = allIdeas.findIndex((item) => item.id === idea.id);
    const prev =
      idx > 0 ? allIdeas[idx - 1] : allIdeas[allIdeas.length - 1] ?? null;
    const next =
      idx >= 0 && idx < allIdeas.length - 1
        ? allIdeas[idx + 1]
        : allIdeas[0] ?? null;
    return {
      prevIdea: prev && prev.id !== idea.id ? prev : null,
      nextIdea: next && next.id !== idea.id ? next : null,
    };
  }, [allIdeas, idea.id]);

  const totalConclusions = useMemo(
    () =>
      idea.discussionRounds.reduce(
        (sum, r) => sum + r.keyConclusions.length,
        0
      ),
    [idea.discussionRounds]
  );

  const totalOpenQuestions = useMemo(
    () =>
      idea.discussionRounds.reduce(
        (sum, r) => sum + r.openQuestions.length,
        0
      ),
    [idea.discussionRounds]
  );

  return (
    <div className="pb-16">
      {/* ================================================================== */}
      {/* Sticky Apple Product Sub-Navigation Bar                            */}
      {/* ================================================================== */}
      <div className="sticky top-14 z-30 apple-glass border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Left: Back to Ideas Vault + Title + Status */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToIdeas}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/85 px-3 py-1 text-xs font-medium text-apple-ink transition-all hover:bg-white active:scale-[0.98] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">返回想法孵化池</span>
              <span className="sm:hidden">孵化池</span>
            </button>

            <span className="hidden h-4 w-px bg-black/[0.1] sm:block dark:bg-white/[0.14]" />

            <div className="flex min-w-0 max-w-[180px] items-center gap-2 xl:max-w-[260px]">
              <span className="truncate text-xs font-semibold tracking-tight text-apple-ink sm:text-sm dark:text-apple-darkInk">
                {idea.title}
              </span>
              <div className="hidden xl:block">
                <IdeaStatusBadge status={idea.status} />
              </div>
            </div>
          </div>

          {/* Center: Section Anchor Smooth Scroll Pills */}
          <nav
            aria-label="推演专页章节导航"
            className="hidden shrink-0 items-center gap-0.5 lg:flex"
          >
            {SECTION_ANCHORS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    active
                      ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                      : 'text-apple-inkSecondary hover:bg-black/[0.05] hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.08] dark:hover:text-apple-darkInk'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Quick Action CTA + Share */}
          <div className="flex shrink-0 items-center gap-2">
            {isPromoted && idea.promotion.promotedProjectId ? (
              <button
                type="button"
                onClick={() =>
                  onSelectProject(idea.promotion.promotedProjectId!)
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] dark:bg-[#30D158] dark:text-black"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>查看正式项目专页</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection('idea-sec-promotion')}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#0077ED] active:scale-[0.98] dark:bg-apple-blueDark dark:text-black"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>正式立项接口</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleCopy('share-idea-url', window.location.href)}
              aria-label="复制当前想法专页链接"
              title="复制当前想法专页直达链接"
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/85 text-apple-inkSecondary transition-colors hover:text-apple-ink sm:flex dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
            >
              {copiedKey === 'share-idea-url' ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Section Anchor Scroll Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-black/[0.04] px-4 py-1.5 lg:hidden dark:border-white/[0.06]">
          {SECTION_ANCHORS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                    : 'bg-black/[0.04] text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================== */}
      {/* Promoted Banner (Shown when idea has graduated to formal project)  */}
      {/* ================================================================== */}
      {isPromoted && idea.promotion.promotedProjectId && (
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/[0.12] via-teal-500/[0.07] to-transparent p-5 sm:flex-row sm:items-center dark:border-[#30D158]/35 dark:from-[#30D158]/[0.16] dark:via-emerald-500/[0.08]">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white dark:bg-[#30D158] dark:text-black">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                  该孵化课题已正式建仓立项（Project ID:{' '}
                  <code className="font-mono text-xs">
                    {idea.promotion.promotedProjectId}
                  </code>
                  ）
                </p>
                <p className="mt-0.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  本页作为立项前多轮头脑风暴的原始推演档案永久保留；后续研发里程碑与实验结果请在正式项目专页追踪。
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onSelectProject(idea.promotion.promotedProjectId!)
              }
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] dark:bg-[#30D158] dark:text-black"
            >
              <span>已正式立项 → 前往查看正式项目深度专页</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODULE 1: Executive Hero & Maturity Gauge                          */}
      {/* ================================================================== */}
      <section
        id="idea-sec-hero"
        className="relative overflow-hidden pt-8 sm:pt-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-96 max-w-5xl rounded-full bg-gradient-to-b from-[#0071E3]/[0.11] via-purple-500/[0.04] to-transparent blur-3xl dark:from-[#2997FF]/[0.17] dark:via-purple-400/[0.07]"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="apple-card relative overflow-hidden rounded-[28px] p-6 sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.07] via-indigo-500/[0.02] to-transparent dark:from-[#2997FF]/[0.13]"
            />

            <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
              {/* Left Title & Meta */}
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-medium text-apple-inkSecondary dark:bg-white/[0.1] dark:text-apple-darkInkSecondary">
                    {idea.categoryName} · {idea.categoryNameEn}
                  </span>
                  <IdeaStatusBadge status={idea.status} size="md" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-400/15 dark:text-purple-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    讨论搭档：{idea.discussedWith}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs tabular-nums text-apple-inkTertiary">
                    <Calendar className="h-3.5 w-3.5" />
                    创建 {idea.createdAt} · 更新 {idea.updatedAt}
                  </span>
                </div>

                <h1 className="apple-headline-gradient mt-4 text-3xl font-semibold tracking-tight sm:text-5xl lg:text-[3.05rem] lg:leading-[1.13]">
                  {idea.title}
                </h1>

                {idea.titleEn && idea.titleEn !== idea.title && (
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-apple-inkTertiary sm:text-sm">
                    {idea.titleEn}
                  </p>
                )}

                <p className="mt-3.5 text-base leading-relaxed text-apple-inkSecondary sm:text-lg dark:text-apple-darkInkSecondary">
                  {idea.subtitle}
                </p>

                {/* Tags */}
                {idea.tags.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-black/[0.07] bg-white/85 px-3 py-1 text-xs font-medium text-apple-inkSecondary shadow-sm dark:border-white/[0.1] dark:bg-black/45 dark:text-apple-darkInkSecondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Right SVG Maturity Gauge Card */}
              <div className="flex shrink-0 flex-row items-center gap-5 rounded-3xl border border-black/[0.06] bg-white/85 p-5 shadow-sm lg:w-64 lg:flex-col lg:items-center lg:text-center dark:border-white/[0.08] dark:bg-black/45">
                <IdeaMaturityRing
                  maturity={idea.maturity}
                  status={idea.status}
                  size={90}
                  strokeWidth={6}
                />
                <div className="min-w-0 flex-1 lg:w-full">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    方案推演成熟度
                  </p>
                  <p className="mt-1 text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    {statusMeta.label} · Round {idea.discussionRounds.length}
                  </p>
                  <div className="mt-2.5">
                    <IdeaMaturityBar
                      maturity={idea.maturity}
                      status={idea.status}
                      showLabel={false}
                      height="sm"
                    />
                  </div>
                  <p className="mt-2.5 text-[11.5px] leading-snug text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {statusMeta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* 4-Card Quick Telemetry Strip */}
            <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 shadow-sm dark:border-white/[0.08] dark:bg-black/50">
                <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                  头脑风暴演进轮次
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-apple-ink dark:text-apple-darkInk">
                  {idea.discussionRounds.length} 轮
                </p>
                <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  沉淀 {totalConclusions} 项结论 · {totalOpenQuestions} 项待解问题
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 shadow-sm dark:border-white/[0.08] dark:bg-black/50">
                <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                  拟拆解核心架构方向
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-apple-ink dark:text-apple-darkInk">
                  {idea.proposedPlan.architectureModules.length} 大模块
                </p>
                <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  配套 {idea.proposedPlan.mvpFirstSteps.length} 步 MVP 首期实验
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 shadow-sm dark:border-white/[0.08] dark:bg-black/50">
                <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                  可行性与冲击力评级
                </p>
                <p className="mt-1.5 line-clamp-1 text-lg font-semibold tracking-tight text-apple-ink sm:text-xl dark:text-apple-darkInk">
                  {idea.feasibility.scoreOrLevel}
                </p>
                <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  已识别 {idea.feasibility.hardChallenges.length} 项硬核攻关难点
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 shadow-sm dark:border-white/[0.08] dark:bg-black/50">
                <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                  预设升级目标仓库
                </p>
                <p className="mt-1.5 truncate font-mono text-sm font-semibold text-apple-blue sm:text-base dark:text-apple-blueDark">
                  {idea.promotion.targetRepoSlug}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {idea.promotion.defaultVisibility === 'private' ? (
                    <>
                      <Lock className="h-3 w-3 text-purple-500" />
                      默认 Private 科研私仓
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3 text-emerald-500" />
                      默认 Public 开源仓库
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Editorial Core Summary */}
            <div className="relative z-10 mt-7 rounded-2xl border border-black/[0.06] bg-white/90 p-5 sm:p-6 dark:border-white/[0.08] dark:bg-black/45">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-apple-blue dark:text-apple-blueDark">
                <BookOpen className="h-3.5 w-3.5" />
                Idea Executive Thesis · 课题核心摘要
              </div>
              <p className="mt-3 text-[15px] leading-[1.85] text-apple-ink sm:text-base dark:text-apple-darkInk">
                {idea.summary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 2: Spark Origin, Core Hypothesis & Key Pain Points          */}
      {/* ================================================================== */}
      <section id="idea-sec-hypothesis" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <IdeaSectionHeading
            kicker="02 · Spark Origin & Core Hypothesis"
            title="灵感缘起、核心假设与关键痛点剖析"
            subtitle="追溯课题最初的触发场景，界定与传统范式的本质差异以及亟待突破的系统瓶颈。"
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Spark Origin & Core Hypothesis */}
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div className="apple-card rounded-bento p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-purple-700 dark:text-purple-300">
                  <Sparkles className="h-4 w-4" />
                  灵感触发点与问题背景 · Spark Origin
                </div>
                <p className="mt-3 text-sm leading-[1.8] text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {idea.sparkOrigin}
                </p>
              </div>

              <div className="apple-card relative flex-1 overflow-hidden rounded-bento p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.08] via-indigo-500/[0.03] to-transparent dark:from-[#2997FF]/[0.14]"
                />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-blue dark:text-apple-blueDark">
                    <Lightbulb className="h-4 w-4" />
                    核心科学 / 工程假设 · Core Hypothesis
                  </div>
                  <p className="mt-3 text-[15px] font-medium leading-[1.8] text-apple-ink dark:text-apple-darkInk">
                    {idea.coreHypothesis}
                  </p>

                  {idea.proposedPlan.targetVenuesOrDeliverables &&
                    idea.proposedPlan.targetVenuesOrDeliverables.length > 0 && (
                      <div className="mt-5 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                          <Target className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                          潜在目标顶会与预期交付产出
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {idea.proposedPlan.targetVenuesOrDeliverables.map(
                            (venue, idx) => (
                              <span
                                key={idx}
                                className="rounded-full border border-[#0071E3]/20 bg-white/90 px-3 py-1 text-xs font-semibold text-apple-blue dark:border-[#2997FF]/25 dark:bg-black/50 dark:text-apple-blueDark"
                              >
                                {venue}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* Right: Key Pain Points */}
            <div className="apple-card rounded-bento p-6 lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                拟解决的关键瓶颈与痛点列表 · Key Pain Points
              </div>
              <p className="mt-1.5 text-xs text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                传统架构在真实复杂工作负载下暴露出的核心结构性矛盾：
              </p>

              <div className="mt-4 space-y-3">
                {idea.painPoints.map((pt, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-black/[0.05] bg-apple-canvas/85 p-4 dark:border-white/[0.07] dark:bg-black/45"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-mono text-[11px] font-bold text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="text-xs leading-[1.75] text-apple-ink sm:text-[13px] dark:text-apple-darkInk">
                        {pt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 3: Proposed Architecture Modules & MVP First-Step Playbook  */}
      {/* ================================================================== */}
      <section id="idea-sec-architecture" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <IdeaSectionHeading
            kicker="03 · Proposed Architecture & First-Step MVP"
            title="拟定技术架构模块拆解与 MVP 最小可行验证清单"
            subtitle="将宏观研究构想收敛为边界清晰的架构单元，并规划零盲目投入的首阶段切入路径。"
          />

          {/* Co-Design Modules Grid */}
          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
              <Cpu className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
              Architecture &amp; Co-Design Pillars · 核心技术方向与模块拆解（
              {idea.proposedPlan.architectureModules.length} 项）
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {idea.proposedPlan.architectureModules.map((mod, idx, arr) => {
                const isLastOdd =
                  arr.length % 2 === 1 && idx === arr.length - 1;
                return (
                  <div
                    key={`${mod.name}-${idx}`}
                    className={`apple-card flex flex-col justify-between rounded-bento p-6 ${
                      isLastOdd ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-apple-ink px-2.5 py-1 font-mono text-[11px] font-bold text-white dark:bg-white dark:text-black">
                          MODULE {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-[#0071E3]/10 px-3 py-0.5 text-[11.5px] font-semibold text-apple-blue dark:bg-[#2997FF]/15 dark:text-apple-blueDark">
                          {mod.role}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-base font-semibold tracking-tight text-apple-ink sm:text-lg dark:text-apple-darkInk">
                        {mod.name}
                      </h3>

                      <p className="mt-2.5 text-xs leading-[1.8] text-apple-inkSecondary sm:text-[13.5px] dark:text-apple-darkInkSecondary">
                        {mod.keyMechanism}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive First-Step MVP Playbook */}
          <div className="apple-card mt-6 rounded-bento p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-[#30D158]">
                  <Compass className="h-4 w-4" />
                  First-Step MVP Playbook · 最小可行验证实验清单
                </div>
                <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  立项前后优先执行的低成本高信息量 Profiling 与先导验证步骤（可点击临时勾选演练）：
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158]">
                {idea.proposedPlan.mvpFirstSteps.length} MVP Steps
              </span>
            </div>

            <ul className="mt-5 space-y-2.5">
              {idea.proposedPlan.mvpFirstSteps.map((step, idx) => {
                const checked = Boolean(checkedMvp[idx]);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedMvp((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className="flex w-full items-start gap-3 rounded-2xl border border-black/[0.06] bg-apple-canvas/75 px-4 py-3.5 text-left transition-colors hover:border-black/[0.14] dark:border-white/[0.08] dark:bg-black/45 dark:hover:border-white/[0.18]"
                    >
                      {checked ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-[#30D158]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-apple-inkTertiary" />
                      )}
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-xs leading-[1.75] sm:text-[13.5px] ${
                            checked
                              ? 'text-apple-inkTertiary line-through'
                              : 'text-apple-ink dark:text-apple-darkInk'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                          idx === 0
                            ? 'bg-rose-500/12 text-rose-600 dark:bg-rose-400/20 dark:text-rose-300'
                            : 'bg-black/[0.05] text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary'
                        }`}
                      >
                        STEP 0{idx + 1} · {idx === 0 ? 'P0' : 'P1'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 4: Feasibility, Hard Challenges & Compute Matrix            */}
      {/* ================================================================== */}
      <section id="idea-sec-feasibility" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <IdeaSectionHeading
            kicker="04 · Feasibility & Risk Matrix"
            title="可行性评估、硬核技术挑战与算力/硬件需求"
            subtitle="客观审视工程落地门槛、仿真与流片/原型成本，提前识别审稿人或落地场景最苛刻的质疑点。"
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Feasibility Rating */}
            <div className="apple-card rounded-bento p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-blue dark:text-apple-blueDark">
                <Target className="h-4 w-4" />
                综合可行性评级 · Feasibility Level
              </div>
              <p className="mt-3 text-xl font-semibold tracking-tight text-apple-ink sm:text-2xl dark:text-apple-darkInk">
                {idea.feasibility.scoreOrLevel}
              </p>

              <div className="mt-5 rounded-2xl border border-black/[0.06] bg-apple-canvas/85 p-4 dark:border-white/[0.08] dark:bg-black/45">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  <Cpu className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400" />
                  算力、仿真器与硬件资源评估
                </p>
                <p className="mt-2 text-xs leading-[1.8] text-apple-inkSecondary sm:text-[13px] dark:text-apple-darkInkSecondary">
                  {idea.feasibility.computeAndHardwareNeeds}
                </p>
              </div>
            </div>

            {/* Hard Challenges */}
            <div className="apple-card rounded-bento p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-rose-600 dark:text-rose-400">
                <ShieldAlert className="h-4 w-4" />
                硬核攻关难点与风险矩阵 · Hard Technical Challenges
              </div>

              <div className="mt-4 space-y-3">
                {idea.feasibility.hardChallenges.map((challenge, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-rose-500/15 bg-rose-500/[0.04] p-4 dark:border-rose-400/20 dark:bg-rose-400/[0.07]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[10.5px] font-bold text-rose-700 dark:bg-rose-400/20 dark:text-rose-300">
                        RISK 0{idx + 1}
                      </span>
                      <p className="flex-1 text-xs leading-[1.75] text-apple-ink sm:text-[13px] dark:text-apple-darkInk">
                        {challenge}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 5: Multi-Round Brainstorming Timeline / Rounds              */}
      {/* ================================================================== */}
      <section id="idea-sec-discussions" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <IdeaSectionHeading
            kicker="05 · Multi-Round Brainstorming Timeline"
            title="多轮头脑风暴演进纪要"
            subtitle={`完整记录每次与「${idea.discussedWith}」碰撞出的关键结论与待收敛开放问题，支持增量追加后续讨论轮次。`}
          />

          <ol className="relative mt-6 space-y-6 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-px before:bg-black/[0.09] dark:before:bg-white/[0.12]">
            {idea.discussionRounds.map((round) => (
              <li key={round.round} className="relative pl-12">
                <span className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#0071E3]/40 bg-white font-mono text-xs font-bold text-apple-blue shadow-sm dark:border-[#2997FF]/45 dark:bg-apple-darkSurface dark:text-apple-blueDark">
                  R{round.round}
                </span>

                <div className="apple-card rounded-bento p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-apple-blue dark:bg-[#2997FF]/15 dark:text-apple-blueDark">
                          Round {round.round}
                        </span>
                        <span className="font-mono text-xs text-apple-inkTertiary">
                          {round.date}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-700 dark:bg-purple-400/15 dark:text-purple-300">
                          <MessageSquareText className="h-3 w-3" />
                          与 {idea.discussedWith} 对谈
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight text-apple-ink sm:text-xl dark:text-apple-darkInk">
                        {round.topic}
                      </h3>
                    </div>
                  </div>

                  {/* Key Conclusions */}
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-[#30D158]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      本轮核心推演结论（{round.keyConclusions.length} 项）
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {round.keyConclusions.map((conclusion, cIdx) => (
                        <li
                          key={cIdx}
                          className="flex items-start gap-2.5 rounded-2xl border border-black/[0.05] bg-apple-canvas/80 px-4 py-3 text-xs leading-[1.78] text-apple-ink sm:text-[13.5px] dark:border-white/[0.07] dark:bg-black/45 dark:text-apple-darkInk"
                        >
                          <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
                          <span>{conclusion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Open Questions */}
                  {round.openQuestions.length > 0 && (
                    <div className="mt-5 border-t border-black/[0.05] pt-5 dark:border-white/[0.07]">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                        <HelpCircle className="h-3.5 w-3.5" />
                        待收敛开放问题 · Open Questions for Next Round
                      </p>
                      <ul className="mt-3 space-y-2">
                        {round.openQuestions.map((question, qIdx) => (
                          <li
                            key={qIdx}
                            className="flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-xs leading-[1.75] text-apple-ink sm:text-[13px] dark:border-amber-400/25 dark:bg-amber-400/[0.09] dark:text-apple-darkInk"
                          >
                            <span className="mt-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                              Q{qIdx + 1}
                            </span>
                            <span>{question}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* Incremental Round Append Helper Strip */}
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white/85 px-5 py-3.5 sm:flex-row sm:items-center dark:border-white/[0.09] dark:bg-apple-darkSurface/90">
            <div className="flex items-center gap-2.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              <Terminal className="h-4 w-4 shrink-0 text-apple-blue dark:text-apple-blueDark" />
              <span>
                下次与「{idea.discussedWith}」继续讨论后，可增量追加{' '}
                <strong className="font-semibold text-apple-ink dark:text-apple-darkInk">
                  Round {idea.discussionRounds.length + 1}
                </strong>{' '}
                纪要：
              </span>
              <code className="hidden rounded bg-black/[0.05] px-2 py-0.5 font-mono text-[11px] text-apple-ink lg:inline dark:bg-white/[0.08] dark:text-apple-darkInk">
                {appendRoundCommand}
              </code>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('append-round-cmd', appendRoundCommand)}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-black/[0.09] bg-white px-3.5 py-1.5 text-xs font-medium text-apple-ink transition-colors hover:border-apple-blue/40 hover:text-apple-blue dark:border-white/[0.14] dark:bg-black/40 dark:text-apple-darkInk"
            >
              {copiedKey === 'append-round-cmd' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  已复制追加命令
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  复制增量追加命令
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 6: Formal Project Promotion Interface                       */}
      {/* ================================================================== */}
      <section id="idea-sec-promotion" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <IdeaSectionHeading
            kicker="06 · Formal Project Promotion Interface"
            title="扩展升级为正式项目接口"
            subtitle="当推演成熟决定立项动手时，通过零依赖同步脚本一键将该想法高保真转化为正式项目卡片、6 模块深度档案并建立双向回链。"
          />

          <div className="apple-card relative mt-6 overflow-hidden rounded-[28px] p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.08] via-emerald-500/[0.03] to-transparent dark:from-[#2997FF]/[0.14] dark:via-[#30D158]/[0.06]"
            />

            <div className="relative z-10">
              {/* Top Contract Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#0071E3]/20 bg-[#0071E3]/[0.09] px-3.5 py-1 text-xs font-semibold text-apple-blue dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.16] dark:text-apple-blueDark">
                  <Rocket className="h-3.5 w-3.5" />
                  <span>Bidirectional Promotion Contract · 预设正式立项契约</span>
                </div>

                {isPromoted && idea.promotion.promotedProjectId ? (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProject(idea.promotion.promotedProjectId!)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 dark:bg-[#30D158] dark:text-black"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    已升级为正式项目：{idea.promotion.promotedProjectId}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="rounded-full bg-black/[0.05] px-3 py-1 font-mono text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                    promotedProjectId: null（待立项激活）
                  </span>
                )}
              </div>

              {/* 5 Contract Metadata Specifications */}
              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-black/[0.06] bg-white/90 p-4 dark:border-white/[0.08] dark:bg-black/45">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    预设正式项目 ID
                  </p>
                  <p className="mt-1.5 font-mono text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    {idea.promotion.targetProjectId}
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-white/90 p-4 dark:border-white/[0.08] dark:bg-black/45">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    本地工作区相对目录名
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    <FolderGit2 className="h-4 w-4 text-apple-blue dark:text-apple-blueDark" />
                    {idea.promotion.targetWorkspaceDir}
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-white/90 p-4 dark:border-white/[0.08] dark:bg-black/45">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    预设 GitHub 仓库地址
                  </p>
                  <p className="mt-1.5 truncate font-mono text-xs font-semibold text-apple-blue dark:text-apple-blueDark">
                    {targetRepoUrl}
                  </p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-white/90 p-4 dark:border-white/[0.08] dark:bg-black/45">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    默认仓库可见性
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    {idea.promotion.defaultVisibility === 'private' ? (
                      <>
                        <Lock className="h-4 w-4 text-purple-500" />
                        Private（保护未发表首发成果）
                      </>
                    ) : (
                      <>
                        <Globe className="h-4 w-4 text-emerald-500" />
                        Public（公开开源仓库）
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Initial Milestone Strip */}
              <div className="mt-3.5 rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 dark:border-white/[0.08] dark:bg-black/45">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                  立项首个里程碑 · Initial Formal Milestone
                </p>
                <p className="mt-1 text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                  {idea.promotion.initialMilestone}
                </p>
              </div>

              {/* Terminal CLI Box with One-Click Copy */}
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#161618] text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.04] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                    </div>
                    <span className="ml-1 font-mono text-xs text-zinc-300">
                      一键立项转化 CLI（自动同步 site_data + deep_dossiers + 回链状态）
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('promote-dryrun-cmd', dryRunPromoteCommand)
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.14]"
                    >
                      {copiedKey === 'promote-dryrun-cmd' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          已复制 Dry-Run
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          复制 --dry-run 预检
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy('promote-cli-cmd', promoteCommand)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0077ED] dark:bg-[#2997FF] dark:text-black"
                    >
                      {copiedKey === 'promote-cli-cmd' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          已复制正式立项命令
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          一键复制正式立项 CLI 命令
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-relaxed text-sky-300 sm:text-[13px]">
                  <code>$ {promoteCommand}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* Bottom Navigation (Prev / Next Idea or Return to Ideas Vault)      */}
      {/* ================================================================== */}
      <section className="mt-14 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {prevIdea || nextIdea ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prevIdea && (
                <button
                  type="button"
                  onClick={() => onSelectIdea(prevIdea.id)}
                  className="apple-card apple-card-interactive group flex items-center justify-between gap-4 rounded-bento p-5 text-left"
                >
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                      <ArrowLeft className="h-3 w-3" />
                      上一个孵化想法
                    </p>
                    <p className="mt-1.5 truncate text-base font-semibold text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                      {prevIdea.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {prevIdea.subtitle}
                    </p>
                  </div>
                  <IdeaStatusBadge status={prevIdea.status} />
                </button>
              )}

              {nextIdea && (
                <button
                  type="button"
                  onClick={() => onSelectIdea(nextIdea.id)}
                  className="apple-card apple-card-interactive group flex items-center justify-between gap-4 rounded-bento p-5 text-left sm:flex-row-reverse sm:text-right"
                >
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary sm:flex-row-reverse">
                      <ArrowRight className="h-3 w-3" />
                      下一个孵化想法
                    </p>
                    <p className="mt-1.5 truncate text-base font-semibold text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                      {nextIdea.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {nextIdea.subtitle}
                    </p>
                  </div>
                  <IdeaStatusBadge status={nextIdea.status} />
                </button>
              )}
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onBackToIdeas}
                className="apple-card apple-card-interactive inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-apple-ink dark:text-apple-darkInk"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                返回想法孵化池总览
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

interface IdeaSectionHeadingProps {
  kicker: string;
  title: string;
  subtitle?: string;
}

const IdeaSectionHeading: React.FC<IdeaSectionHeadingProps> = ({
  kicker,
  title,
  subtitle,
}) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
      {kicker}
    </p>
    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
      {title}
    </h2>
    {subtitle && (
      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
        {subtitle}
      </p>
    )}
  </div>
);
