import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Code2,
  Compass,
  Copy,
  Cpu,
  Disc,
  ExternalLink,
  FileCode2,
  FileText,
  FolderGit2,
  FolderOpen,
  GitBranch,
  Github,
  Globe,
  Layers,
  Lightbulb,
  Lock,
  Play,
  Share2,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';
import {
  extractRepoSlug,
  getRepoVisibilityLabel,
} from '../lib/loadSiteData';
import type { AccentTone, NormalizedProjectItem } from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { ProgressRing } from './ProgressRing';
import { StatusBadge } from './StatusBadge';

interface ProjectDetailPageProps {
  project: NormalizedProjectItem;
  allProjects: NormalizedProjectItem[];
  onBackHome: () => void;
  onSelectProject: (projectId: string) => void;
  onNavigateRoadmap: () => void;
  onSelectIdea?: (ideaId: string) => void;
}

const SECTION_ANCHORS = [
  { id: 'sec-overview', label: '全景导读' },
  { id: 'sec-problem', label: '痛点与破局' },
  { id: 'sec-architecture', label: '系统架构' },
  { id: 'sec-benchmarks', label: '实验与基准' },
  { id: 'sec-codebase', label: '代码库解剖' },
  { id: 'sec-playbook', label: '演进与重启手册' },
] as const;

const HERO_WASH: Record<AccentTone, string> = {
  blue: 'from-[#0071E3]/[0.1] via-sky-400/[0.03] to-transparent dark:from-[#2997FF]/[0.16]',
  indigo:
    'from-indigo-500/[0.1] via-blue-400/[0.03] to-transparent dark:from-indigo-400/[0.16]',
  emerald:
    'from-emerald-500/[0.1] via-teal-400/[0.03] to-transparent dark:from-emerald-400/[0.15]',
  amber:
    'from-amber-500/[0.11] via-orange-400/[0.03] to-transparent dark:from-amber-400/[0.16]',
  purple:
    'from-purple-500/[0.1] via-violet-400/[0.03] to-transparent dark:from-purple-400/[0.16]',
  slate:
    'from-slate-500/[0.08] via-zinc-400/[0.02] to-transparent dark:from-slate-400/[0.14]',
};

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  allProjects,
  onBackHome,
  onSelectProject,
  onNavigateRoadmap,
  onSelectIdea,
}) => {
  const [activeSection, setActiveSection] = useState<string>('sec-overview');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localChecked, setLocalChecked] = useState<Record<number, boolean>>({});

  const dossier = project.deepDossier;
  const repoInfo = getRepoVisibilityLabel(
    project.repoVisibility,
    Boolean(project.repoUrl)
  );
  const repoSlug = extractRepoSlug(project.repoUrl ?? project.suggestedRepoUrl);

  // Reset local interactive state when switching project
  useEffect(() => {
    setActiveSection('sec-overview');
    setCopiedKey(null);
    const initialChecks: Record<number, boolean> = {};
    dossier.actionPlaybook.nextActionChecklist.forEach((item, idx) => {
      initialChecks[idx] = Boolean(item.done);
    });
    setLocalChecked(initialChecks);
  }, [project.id, dossier.actionPlaybook.nextActionChecklist]);

  // Lightweight scroll spy for sticky sub-nav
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
  }, [project.id]);

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 122;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setActiveSection(sectionId);
  };

  const { prevProject, nextProject, siblingProjects } = useMemo(() => {
    const idx = allProjects.findIndex((p) => p.id === project.id);
    const prev =
      idx > 0
        ? allProjects[idx - 1]
        : allProjects[allProjects.length - 1] ?? null;
    const next =
      idx >= 0 && idx < allProjects.length - 1
        ? allProjects[idx + 1]
        : allProjects[0] ?? null;
    const siblings = allProjects
      .filter((p) => p.category === project.category && p.id !== project.id)
      .slice(0, 4);
    return {
      prevProject: prev && prev.id !== project.id ? prev : null,
      nextProject: next && next.id !== project.id ? next : null,
      siblingProjects: siblings,
    };
  }, [allProjects, project.id, project.category]);

  const isPaused = project.status === 'paused';
  const wash = HERO_WASH[project.accent ?? 'blue'];

  return (
    <div className="pb-16">
      {/* ================================================================== */}
      {/* Sticky Apple Product Sub-Navigation Bar                            */}
      {/* ================================================================== */}
      <div className="sticky top-14 z-30 apple-glass border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Left: Back breadcrumb + project badge */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/85 px-3 py-1 text-xs font-medium text-apple-ink transition-all hover:bg-white active:scale-[0.98] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">返回项目总览</span>
              <span className="sm:hidden">返回</span>
            </button>

            <span className="hidden h-4 w-px bg-black/[0.1] sm:block dark:bg-white/[0.14]" />

            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-xs font-semibold tracking-tight text-apple-ink sm:text-sm dark:text-apple-darkInk">
                {project.title}
              </span>
              <div className="hidden sm:block">
                <StatusBadge status={project.status} />
              </div>
            </div>
          </div>

          {/* Center: Section Anchor Smooth Scroll Pills */}
          <nav
            aria-label="专页章节导航"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {SECTION_ANCHORS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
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

          {/* Right: Prominent GitHub CTA + Share */}
          <div className="flex shrink-0 items-center gap-2">
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={
                  repoInfo.isPrivate
                    ? 'Private Repo — 登录 @754717731 即可直达源码'
                    : '打开 GitHub 公开仓库'
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium shadow-sm transition-all active:scale-[0.98] ${
                  repoInfo.isPrivate
                    ? 'bg-purple-600 text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-400'
                    : 'bg-apple-ink text-white hover:opacity-90 dark:bg-white dark:text-black'
                }`}
              >
                <Github className="h-3.5 w-3.5" />
                {repoInfo.isPrivate ? (
                  <Lock className="h-3 w-3 opacity-90" />
                ) : (
                  <Globe className="h-3 w-3 opacity-90" />
                )}
                <span>{repoInfo.full}</span>
                <ArrowUpRight className="h-3 w-3 opacity-80" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  project.suggestedRepoUrl &&
                  handleCopy('subnav-repo', project.suggestedRepoUrl)
                }
                title={project.suggestedRepoUrl ?? '本地 Git 仓库就绪'}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-apple-inkSecondary transition-colors hover:text-apple-ink dark:border-white/[0.14] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
              >
                {copiedKey === 'subnav-repo' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>已复制建议地址</span>
                  </>
                ) : (
                  <>
                    <FolderGit2 className="h-3.5 w-3.5" />
                    <span>本地 Git 就绪</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleCopy('share-url', window.location.href)}
              aria-label="复制当前专页链接"
              title="复制当前专页直达链接"
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/85 text-apple-inkSecondary transition-colors hover:text-apple-ink sm:flex dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
            >
              {copiedKey === 'share-url' ? (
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
      {/* MODULE 1: Executive Hero & Metric Bento                            */}
      {/* ================================================================== */}
      <section id="sec-overview" className="relative overflow-hidden pt-8 sm:pt-12">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-24 mx-auto h-96 max-w-5xl rounded-full bg-gradient-to-b ${wash} blur-3xl`}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="apple-card relative overflow-hidden rounded-[28px] p-6 sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${wash} opacity-80`}
            />

            <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
              {/* Left Title & Meta */}
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-medium text-apple-inkSecondary dark:bg-white/[0.1] dark:text-apple-darkInkSecondary">
                    {project.categoryName} · {project.categoryNameEn}
                  </span>
                  <StatusBadge status={project.status} size="md" />
                  <span className="inline-flex items-center gap-1 text-xs tabular-nums text-apple-inkTertiary">
                    <Calendar className="h-3.5 w-3.5" />
                    更新于 {project.updatedAt}
                  </span>
                  {!dossier.isSynthesized && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[11px] font-medium text-apple-blue dark:bg-[#2997FF]/15 dark:text-apple-blueDark">
                      <Sparkles className="h-3 w-3" />
                      深度全景档案
                    </span>
                  )}
                  {project.originIdeaId && onSelectIdea && (
                    <button
                      type="button"
                      onClick={() => onSelectIdea(project.originIdeaId!)}
                      className="inline-flex items-center gap-1 rounded-full border border-purple-500/25 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 transition-colors hover:bg-purple-500/20 dark:border-purple-400/30 dark:bg-purple-400/15 dark:text-purple-300 dark:hover:bg-purple-400/25"
                    >
                      <Lightbulb className="h-3 w-3" />
                      <span>源自想法孵化池</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <h1 className="apple-headline-gradient mt-4 text-3xl font-semibold tracking-tight sm:text-5xl lg:text-[3.1rem] lg:leading-[1.12]">
                  {project.title}
                </h1>

                {project.titleEn && project.titleEn !== project.title && (
                  <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.14em] text-apple-inkTertiary sm:text-sm">
                    {project.titleEn}
                  </p>
                )}

                <p className="mt-3.5 text-base leading-relaxed text-apple-inkSecondary sm:text-lg dark:text-apple-darkInkSecondary">
                  {project.subtitle}
                </p>

                {/* Tech Stack Badges */}
                {project.techStack.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/[0.07] bg-white/85 px-3 py-1 text-xs font-medium text-apple-inkSecondary shadow-sm dark:border-white/[0.1] dark:bg-black/45 dark:text-apple-darkInkSecondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Repo + Secondary Repos + Demo / Docs Row */}
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-all hover:opacity-90 active:scale-[0.98] ${
                        repoInfo.isPrivate
                          ? 'bg-purple-600 text-white dark:bg-purple-500'
                          : 'bg-apple-ink text-white dark:bg-white dark:text-black'
                      }`}
                    >
                      <Github className="h-4 w-4" />
                      <span>{repoInfo.full}</span>
                      {repoSlug && (
                        <span className="hidden font-mono text-[11px] opacity-80 sm:inline">
                          ({repoSlug})
                        </span>
                      )}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    project.suggestedRepoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy('hero-suggested-repo', project.suggestedRepoUrl!)
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-black/[0.1] bg-white px-4 py-2 text-xs font-medium text-apple-ink transition-colors hover:bg-black/[0.03] dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk"
                      >
                        {copiedKey === 'hero-suggested-repo' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span>已复制建议仓库地址</span>
                          </>
                        ) : (
                          <>
                            <FolderGit2 className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                            <span>本地 Git 就绪 · 复制 {repoSlug}</span>
                          </>
                        )}
                      </button>
                    )
                  )}

                  {project.secondaryRepoUrls.map((secRepo) => (
                    <a
                      key={secRepo.url}
                      href={secRepo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.09] bg-white/90 px-3.5 py-2 text-xs font-medium text-apple-ink transition-colors hover:border-apple-blue/40 hover:text-apple-blue dark:border-white/[0.14] dark:bg-black/45 dark:text-apple-darkInk dark:hover:border-apple-blueDark/40 dark:hover:text-apple-blueDark"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>关联子仓：{secRepo.label}</span>
                      {secRepo.visibility === 'private' && (
                        <Lock className="h-3 w-3 text-purple-500" />
                      )}
                      <ArrowUpRight className="h-3 w-3 opacity-70" />
                    </a>
                  ))}

                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-medium text-white hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      在线演示
                    </a>
                  )}

                  {project.docsUrl && (
                    <a
                      href={project.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.09] bg-white px-4 py-2 text-xs font-medium text-apple-ink hover:bg-black/[0.03] dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      扩展文档
                    </a>
                  )}
                </div>
              </div>

              {/* Right SVG Ring Dashboard Card */}
              <div className="flex shrink-0 flex-row items-center gap-5 rounded-3xl border border-black/[0.06] bg-white/85 p-5 shadow-sm lg:w-64 lg:flex-col lg:items-center lg:text-center dark:border-white/[0.08] dark:bg-black/45">
                <ProgressRing
                  progress={project.progress}
                  status={project.status}
                  size={88}
                  strokeWidth={6}
                />
                <div className="min-w-0 flex-1 lg:w-full">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    整体完成度
                  </p>
                  <p className="mt-1 text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    已完成 {project.completedMilestones} / {project.totalMilestones} 项里程碑
                  </p>
                  <div className="mt-2.5">
                    <ProgressBar
                      progress={project.progress}
                      status={project.status}
                      showLabel={false}
                      height="sm"
                    />
                  </div>
                  {project.currentMilestoneTitle && (
                    <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-snug text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {isPaused ? '停驻节点：' : '当前聚焦：'}
                      <span className="font-medium text-apple-ink dark:text-apple-darkInk">
                        {project.currentMilestoneTitle}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Key Quantitative Metric Bento Strip (3–4 High-Contrast Cards) */}
            {project.metrics.length > 0 && (
              <div
                className={`relative z-10 mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
                  project.metrics.length >= 4
                    ? 'lg:grid-cols-4'
                    : 'lg:grid-cols-3'
                }`}
              >
                {project.metrics.slice(0, 4).map((metric, idx) => (
                  <div
                    key={`${metric.label}-${idx}`}
                    className="rounded-2xl border border-black/[0.06] bg-white/90 px-5 py-4 shadow-sm dark:border-white/[0.08] dark:bg-black/50"
                  >
                    <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                      {metric.label}
                    </p>
                    <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-apple-ink sm:text-[1.75rem] dark:text-apple-darkInk">
                      {metric.value}
                    </p>
                    {metric.detail && (
                      <p className="mt-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                        {metric.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Editorial Executive Summary */}
            <div className="relative z-10 mt-7 rounded-2xl border border-black/[0.06] bg-white/90 p-5 sm:p-6 dark:border-white/[0.08] dark:bg-black/45">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-apple-blue dark:text-apple-blueDark">
                <BookOpen className="h-3.5 w-3.5" />
                Executive Summary · 全景导读
              </div>
              <p className="mt-3 text-[15px] leading-[1.85] text-apple-ink sm:text-base dark:text-apple-darkInk">
                {dossier.executiveSummary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 2: Problem, Pain Points & Breakthrough Thesis               */}
      {/* ================================================================== */}
      <section id="sec-problem" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="02 · Problem & Methodology"
            title="背景痛点与破局方法论"
            subtitle="厘清既有方案的真实瓶颈，以及本项目的核心立论与差异化突破。"
          />

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Background & 3 Core Pain Points */}
            <div className="apple-card flex flex-col justify-between rounded-bento p-6 lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  研究背景与传统方案核心痛点
                </div>

                <p className="mt-3 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {dossier.problemBackground}
                </p>

                <div className="mt-5 space-y-3">
                  {dossier.corePainPoints.map((pt, idx) => (
                    <div
                      key={`${pt.title}-${idx}`}
                      className="rounded-2xl border border-black/[0.05] bg-apple-canvas/85 p-4 dark:border-white/[0.07] dark:bg-black/45"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-mono text-[11px] font-bold text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                          0{idx + 1}
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                            {pt.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {pt.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Our Approach & Key Highlights */}
            <div className="apple-card relative overflow-hidden rounded-bento p-6 lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.07] via-indigo-500/[0.02] to-transparent dark:from-[#2997FF]/[0.12]"
              />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-blue dark:text-apple-blueDark">
                  <Lightbulb className="h-4 w-4" />
                  核心破局思路 · Our Approach
                </div>

                {dossier.ourApproach.title && (
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                    {dossier.ourApproach.title}
                  </h3>
                )}

                <p className="mt-2.5 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {dossier.ourApproach.summary}
                </p>

                {dossier.ourApproach.pillars.length > 0 && (
                  <div className="mt-5 space-y-2.5">
                    {dossier.ourApproach.pillars.map((pillar, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-2xl border border-[#0071E3]/15 bg-white/85 px-4 py-3 text-xs leading-relaxed text-apple-ink dark:border-[#2997FF]/20 dark:bg-black/45 dark:text-apple-darkInk"
                      >
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
                        <span>{pillar}</span>
                      </div>
                    ))}
                  </div>
                )}

                {project.highlights.length > 0 && (
                  <div className="mt-5 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                      项目核心亮点标签
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.highlights.map((hl, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-black/[0.06] bg-white/90 px-3 py-1 text-[11.5px] font-medium text-apple-inkSecondary dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary"
                        >
                          {hl}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 3: Architecture Pipeline & Core Modules                     */}
      {/* ================================================================== */}
      <section id="sec-architecture" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="03 · System Architecture"
            title="系统架构流水线与核心模块拆解"
            subtitle={dossier.architecture.overview}
          />

          {/* Pipeline Steps Flow Diagram */}
          {dossier.architecture.pipelineSteps.length > 0 && (
            <div className="mt-6">
              <div
                className={`grid grid-cols-1 gap-4 ${
                  dossier.architecture.pipelineSteps.length <= 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {dossier.architecture.pipelineSteps.map((step, idx, arr) => (
                  <div key={`${step.step}-${idx}`} className="relative flex">
                    <div className="apple-card flex w-full flex-col justify-between rounded-bento p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-apple-ink font-mono text-xs font-bold text-white dark:bg-white dark:text-black">
                            {step.step}
                          </span>
                          {idx < arr.length - 1 && (
                            <ChevronRight className="hidden h-4 w-4 text-apple-inkTertiary lg:block" />
                          )}
                        </div>

                        <h3 className="mt-4 text-base font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                          {step.title}
                        </h3>
                        {step.subtitle && (
                          <p className="mt-0.5 font-mono text-[11px] text-apple-blue dark:text-apple-blueDark">
                            {step.subtitle}
                          </p>
                        )}
                        <p className="mt-2.5 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          {step.description}
                        </p>
                      </div>

                      {step.io && (
                        <div className="mt-4 rounded-xl border border-black/[0.05] bg-apple-canvas px-3 py-2 font-mono text-[10.5px] text-apple-inkSecondary dark:border-white/[0.07] dark:bg-black/50 dark:text-apple-darkInkSecondary">
                          {step.io}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Core Modules Dissection Grid */}
          {dossier.architecture.coreModules.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                <Cpu className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                Core Modules · 核心底层组件深度拆解
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {dossier.architecture.coreModules.map((mod, idx) => (
                  <div
                    key={`${mod.name}-${idx}`}
                    className="apple-card flex flex-col justify-between rounded-bento p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-mono text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                          {mod.name}
                        </h4>
                        <span className="rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[11px] font-medium text-apple-blue dark:bg-[#2997FF]/15 dark:text-apple-blueDark">
                          {mod.role}
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-apple-inkSecondary sm:text-[13px] dark:text-apple-darkInkSecondary">
                        {mod.details}
                      </p>
                    </div>

                    {mod.path && (
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/[0.05] pt-3 dark:border-white/[0.07]">
                        <span className="inline-flex items-center gap-1.5 truncate font-mono text-[11px] text-apple-inkTertiary">
                          <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                          {mod.path}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`mod-${idx}`, mod.path!)}
                          className="shrink-0 rounded-lg px-2 py-0.5 text-[11px] text-apple-inkTertiary hover:bg-black/[0.05] hover:text-apple-ink dark:hover:bg-white/[0.08] dark:hover:text-apple-darkInk"
                        >
                          {copiedKey === `mod-${idx}` ? '已复制' : '复制路径'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 4: Quantitative Benchmarks & Key Findings                   */}
      {/* ================================================================== */}
      <section id="sec-benchmarks" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="04 · Quantitative Benchmarks & Findings"
            title="定量实验对比矩阵与核心科学发现"
            subtitle={dossier.quantitativeResults.summary}
          />

          {/* Responsive Apple Minimalist Benchmark Table */}
          {dossier.quantitativeResults.table && (
            <div className="apple-card mt-6 overflow-hidden rounded-bento">
              {dossier.quantitativeResults.table.caption && (
                <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] bg-apple-canvas/70 px-5 py-3.5 dark:border-white/[0.08] dark:bg-black/40">
                  <div className="flex items-center gap-2 text-xs font-semibold text-apple-ink dark:text-apple-darkInk">
                    <BarChart3 className="h-4 w-4 text-apple-blue dark:text-apple-blueDark" />
                    <span>{dossier.quantitativeResults.table.caption}</span>
                  </div>
                  <span className="hidden font-mono text-[11px] text-apple-inkTertiary sm:inline">
                    {dossier.quantitativeResults.table.rows.length} rows ×{' '}
                    {dossier.quantitativeResults.table.headers.length} cols
                  </span>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-black/[0.07] bg-apple-canvas/50 dark:border-white/[0.09] dark:bg-white/[0.03]">
                      {dossier.quantitativeResults.table.headers.map(
                        (header, idx) => (
                          <th
                            key={`${header}-${idx}`}
                            className="whitespace-nowrap px-5 py-3.5 font-semibold text-apple-inkSecondary dark:text-apple-darkInkSecondary"
                          >
                            {header}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {dossier.quantitativeResults.table.rows.map(
                      (row, rowIdx) => {
                        const isHighlighted =
                          dossier.quantitativeResults.table?.highlightRows?.includes(
                            rowIdx
                          );
                        return (
                          <tr
                            key={rowIdx}
                            className={
                              isHighlighted
                                ? 'bg-[#0071E3]/[0.07] font-semibold text-apple-ink dark:bg-[#2997FF]/[0.14] dark:text-apple-darkInk'
                                : rowIdx % 2 === 1
                                  ? 'bg-black/[0.015] text-apple-inkSecondary dark:bg-white/[0.02] dark:text-apple-darkInkSecondary'
                                  : 'text-apple-inkSecondary dark:text-apple-darkInkSecondary'
                            }
                          >
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className={`px-5 py-3.5 tabular-nums ${
                                  cellIdx === 0
                                    ? 'font-semibold text-apple-ink dark:text-apple-darkInk'
                                    : ''
                                } ${
                                  isHighlighted && cellIdx > 0
                                    ? 'text-apple-blue dark:text-apple-blueDark'
                                    : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Key Scientific Findings Cards */}
          {dossier.quantitativeResults.keyFindings.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {dossier.quantitativeResults.keyFindings.map((finding, idx) => (
                <div
                  key={`${finding.title}-${idx}`}
                  className="apple-card flex flex-col justify-between rounded-bento p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-apple-inkTertiary">
                        FINDING 0{idx + 1}
                      </span>
                      {finding.metric && (
                        <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158]">
                          {finding.metric}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold leading-snug text-apple-ink dark:text-apple-darkInk">
                      {finding.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {finding.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 5: Interactive Codebase Anatomy                             */}
      {/* ================================================================== */}
      <section id="sec-codebase" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="05 · Codebase Anatomy"
            title="代码库目录解剖图谱"
            subtitle="隔几个月回看也能 10 秒摸清核心源码结构、实验脚本与关键配置落点。"
          />

          <div className="apple-card mt-6 overflow-hidden rounded-bento">
            {/* IDE Window Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] bg-apple-canvas/80 px-5 py-3.5 dark:border-white/[0.08] dark:bg-black/50">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  <Code2 className="h-3.5 w-3.5" />
                  {repoSlug || project.id}
                </span>
              </div>

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-ink px-3 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-black"
                >
                  <Github className="h-3 w-3" />
                  在 GitHub 浏览完整源码
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-apple-inkTertiary">
                  <FolderGit2 className="h-3.5 w-3.5" />
                  本地 Git 仓库结构映射
                </span>
              )}
            </div>

            {/* File Tree Rows */}
            <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {dossier.codebaseMap.map((node, idx) => {
                const isDir = node.type === 'dir';
                const copyId = `code-${idx}`;
                return (
                  <li
                    key={`${node.path}-${idx}`}
                    className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-apple-canvas/60 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          isDir
                            ? 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300'
                            : 'bg-[#0071E3]/10 text-apple-blue dark:bg-[#2997FF]/15 dark:text-apple-blueDark'
                        }`}
                      >
                        {isDir ? (
                          <FolderOpen className="h-4 w-4" />
                        ) : (
                          <FileCode2 className="h-4 w-4" />
                        )}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="rounded-md bg-black/[0.045] px-2 py-0.5 font-mono text-xs font-semibold text-apple-ink dark:bg-white/[0.08] dark:text-apple-darkInk">
                            {node.path}
                          </code>
                          {node.role && (
                            <span className="rounded-full border border-black/[0.07] px-2 py-0.5 text-[10.5px] font-medium text-apple-inkSecondary dark:border-white/[0.1] dark:text-apple-darkInkSecondary">
                              {node.role}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          {node.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(copyId, node.path)}
                      className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] font-medium text-apple-inkSecondary transition-colors hover:text-apple-ink dark:border-white/[0.12] dark:bg-black/40 dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
                    >
                      {copiedKey === copyId ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" />
                          已复制
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          复制路径
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* MODULE 6: Chronological Log & Restart / Action Playbook            */}
      {/* ================================================================== */}
      <section id="sec-playbook" className="mt-12 sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="06 · Evolution & Action Playbook"
            title="全周期演进时间轴与重启作战手册"
            subtitle="精确记录每个阶段交付物、当前停驻坐标、首选入口文件与一键自检命令。"
          />

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left (7 cols): Chronological Evolution Log */}
            <div className="apple-card rounded-bento p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  <Layers className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                  Chronological Log · 阶段演进记录
                </span>
                <span className="text-xs tabular-nums text-apple-inkTertiary">
                  共 {dossier.chronologicalLog.length} 个阶段
                </span>
              </div>

              <ol className="relative mt-6 space-y-6 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-black/[0.08] dark:before:bg-white/[0.1]">
                {dossier.chronologicalLog.map((entry, idx) => {
                  const isDone = entry.status === 'done';
                  const isCurrent = entry.status === 'current';
                  return (
                    <li
                      key={`${entry.title}-${idx}`}
                      className="relative pl-10"
                    >
                      {/* Status Node Icon */}
                      <span
                        className={`absolute left-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-white dark:bg-apple-darkSurface ${
                          isDone
                            ? 'border-emerald-500/40 text-emerald-500 dark:text-[#30D158]'
                            : isCurrent
                              ? isPaused
                                ? 'border-amber-500/50 text-amber-500 dark:text-amber-400'
                                : 'border-[#0071E3]/50 text-apple-blue dark:text-apple-blueDark'
                              : 'border-black/[0.12] text-apple-inkTertiary dark:border-white/[0.16]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : isCurrent ? (
                          <Disc className="h-4 w-4 animate-pulse" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                      </span>

                      <div
                        className={`rounded-2xl border p-4 ${
                          isCurrent
                            ? isPaused
                              ? 'border-amber-500/30 bg-amber-500/[0.06] dark:border-amber-400/25 dark:bg-amber-400/[0.08]'
                              : 'border-[#0071E3]/25 bg-[#0071E3]/[0.05] dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.09]'
                            : 'border-black/[0.05] bg-apple-canvas/65 dark:border-white/[0.07] dark:bg-black/40'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-apple-inkTertiary">
                            {entry.period}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isDone
                                ? 'bg-emerald-500/12 text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158]'
                                : isCurrent
                                  ? isPaused
                                    ? 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300'
                                    : 'bg-[#0071E3]/15 text-apple-blue dark:bg-[#2997FF]/20 dark:text-[#64B5FF]'
                                  : 'bg-black/[0.05] text-apple-inkTertiary dark:bg-white/[0.08]'
                            }`}
                          >
                            {isDone
                              ? '已完成 ✓'
                              : isCurrent
                                ? isPaused
                                  ? '当前停驻 ●'
                                  : '进行中 ●'
                                : '待推进 ○'}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                          {entry.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                          {entry.summary}
                        </p>

                        {entry.deliverables.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {entry.deliverables.map((deliv, dIdx) => (
                              <span
                                key={dIdx}
                                className="rounded-lg border border-black/[0.06] bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:border-white/[0.09] dark:bg-black/50 dark:text-apple-darkInkSecondary"
                              >
                                {deliv}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Right (5 cols): Sticky Action / Restart Playbook Card */}
            <div className="lg:col-span-5">
              <div
                className={`sticky top-32 rounded-bento border p-6 shadow-apple-card ${
                  isPaused
                    ? 'border-amber-500/30 bg-gradient-to-b from-amber-500/[0.08] via-white to-white dark:border-amber-400/30 dark:from-amber-400/[0.12] dark:via-[#151517] dark:to-[#151517]'
                    : 'border-[#0071E3]/25 bg-gradient-to-b from-[#0071E3]/[0.07] via-white to-white dark:border-[#2997FF]/25 dark:from-[#2997FF]/[0.12] dark:via-[#151517] dark:to-[#151517]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${
                      isPaused
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-apple-blue dark:text-apple-blueDark'
                    }`}
                  >
                    <Compass className="h-4 w-4" />
                    {isPaused ? '搁置重启作战卡' : '当前坐标与推进手册'}
                  </span>
                  {isPaused && (
                    <button
                      type="button"
                      onClick={onNavigateRoadmap}
                      className="text-[11px] font-medium text-amber-700 underline-offset-4 hover:underline dark:text-amber-300"
                    >
                      横向对比全部搁置项 →
                    </button>
                  )}
                </div>

                {/* Current State Diagnosis */}
                <div className="mt-4 rounded-2xl border border-black/[0.06] bg-white/90 p-4 dark:border-white/[0.08] dark:bg-black/45">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    精确停驻坐标 · Diagnosis
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-apple-ink sm:text-[13px] dark:text-apple-darkInk">
                    {dossier.actionPlaybook.currentStateDiagnosis}
                  </p>
                </div>

                {/* Entry Files to Read First */}
                {dossier.actionPlaybook.entryFilesToReadFirst.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                      重拾最先打开的文件 · Entry Files
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {dossier.actionPlaybook.entryFilesToReadFirst.map(
                        (file, idx) => {
                          const cKey = `entry-${idx}`;
                          return (
                            <li
                              key={`${file.path}-${idx}`}
                              className="rounded-xl border border-black/[0.06] bg-white/85 p-3 dark:border-white/[0.08] dark:bg-black/40"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <code className="truncate font-mono text-[11.5px] font-semibold text-apple-blue dark:text-apple-blueDark">
                                  {file.path}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(cKey, file.path)}
                                  className="shrink-0 text-[10.5px] font-medium text-apple-inkTertiary hover:text-apple-ink dark:hover:text-apple-darkInk"
                                >
                                  {copiedKey === cKey ? '✓ 已复制' : '复制'}
                                </button>
                              </div>
                              <p className="mt-1 text-[11.5px] leading-snug text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                                {file.reason}
                              </p>
                            </li>
                          );
                        }
                      )}
                    </ul>
                  </div>
                )}

                {/* Quick Run Commands with One-Click Copy */}
                {dossier.actionPlaybook.quickRunCommands.length > 0 && (
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                      <Terminal className="h-3.5 w-3.5" />
                      快速启动 / 自检命令 · Quick Commands
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      {dossier.actionPlaybook.quickRunCommands.map(
                        (cmd, idx) => {
                          const cKey = `cmd-${idx}`;
                          return (
                            <div
                              key={`${cmd.label}-${idx}`}
                              className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#161618] text-white"
                            >
                              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.04] px-3.5 py-2">
                                <span className="inline-flex items-center gap-1.5 truncate text-[11px] font-medium text-zinc-300">
                                  <Play className="h-3 w-3 text-emerald-400" />
                                  {cmd.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(cKey, cmd.command)}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/[0.1] px-2 py-0.5 text-[10.5px] font-medium text-zinc-100 transition-colors hover:bg-white/[0.18]"
                                >
                                  {copiedKey === cKey ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-400" />
                                      已复制
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      复制命令
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed text-sky-300">
                                <code>$ {cmd.command}</code>
                              </pre>
                              {cmd.description && (
                                <p className="border-t border-white/[0.06] px-3.5 py-1.5 text-[10.5px] text-zinc-400">
                                  {cmd.description}
                                </p>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}

                {/* Interactive Next Action Checklist */}
                {dossier.actionPlaybook.nextActionChecklist.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                      下一步行动清单 · Action Checklist
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {dossier.actionPlaybook.nextActionChecklist.map(
                        (item, idx) => {
                          const checked = Boolean(localChecked[idx]);
                          return (
                            <li key={idx}>
                              <button
                                type="button"
                                onClick={() =>
                                  setLocalChecked((prev) => ({
                                    ...prev,
                                    [idx]: !prev[idx],
                                  }))
                                }
                                className="flex w-full items-start gap-2.5 rounded-xl border border-black/[0.06] bg-white/90 px-3.5 py-2.5 text-left transition-colors hover:border-black/[0.14] dark:border-white/[0.08] dark:bg-black/40 dark:hover:border-white/[0.18]"
                              >
                                {checked ? (
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-[#30D158]" />
                                ) : (
                                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-apple-inkTertiary" />
                                )}
                                <span
                                  className={`flex-1 text-xs leading-relaxed ${
                                    checked
                                      ? 'text-apple-inkTertiary line-through'
                                      : 'text-apple-ink dark:text-apple-darkInk'
                                  }`}
                                >
                                  {item.task}
                                </span>
                                {item.priority && (
                                  <span
                                    className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                      item.priority === 'P0'
                                        ? 'bg-rose-500/12 text-rose-600 dark:bg-rose-400/20 dark:text-rose-300'
                                        : 'bg-black/[0.05] text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary'
                                    }`}
                                  >
                                    {item.priority}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        }
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* Bottom: Same-Domain Related + Prev / Next Seamless Navigation      */}
      {/* ================================================================== */}
      <section className="mt-14 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {siblingProjects.length > 0 && (
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                同领域延伸阅读 · {project.categoryName}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {siblingProjects.map((sib) => (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => onSelectProject(sib.id)}
                    className="apple-card apple-card-interactive inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-apple-ink dark:text-apple-darkInk"
                  >
                    <span>{sib.title}</span>
                    <span className="tabular-nums text-apple-inkTertiary">
                      {sib.progress}%
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prevProject && (
              <button
                type="button"
                onClick={() => onSelectProject(prevProject.id)}
                className="apple-card apple-card-interactive group flex items-center justify-between gap-4 rounded-bento p-5 text-left"
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary">
                    <ArrowLeft className="h-3 w-3" />
                    上一个项目
                  </p>
                  <p className="mt-1.5 truncate text-base font-semibold text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                    {prevProject.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {prevProject.subtitle}
                  </p>
                </div>
                <StatusBadge status={prevProject.status} />
              </button>
            )}

            {nextProject && (
              <button
                type="button"
                onClick={() => onSelectProject(nextProject.id)}
                className="apple-card apple-card-interactive group flex items-center justify-between gap-4 rounded-bento p-5 text-left sm:flex-row-reverse sm:text-right"
              >
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-apple-inkTertiary sm:flex-row-reverse">
                    <ArrowRight className="h-3 w-3" />
                    下一个项目
                  </p>
                  <p className="mt-1.5 truncate text-base font-semibold text-apple-ink group-hover:text-apple-blue dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                    {nextProject.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {nextProject.subtitle}
                  </p>
                </div>
                <StatusBadge status={nextProject.status} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

interface SectionHeadingProps {
  kicker: string;
  title: string;
  subtitle?: string;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({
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
