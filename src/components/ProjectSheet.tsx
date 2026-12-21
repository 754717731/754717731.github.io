import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Disc,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  Sparkles,
  X,
} from 'lucide-react';
import type { NormalizedProjectItem } from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface ProjectSheetProps {
  project: NormalizedProjectItem | null;
  onClose: () => void;
}

export const ProjectSheet: React.FC<ProjectSheetProps> = ({
  project,
  onClose,
}) => {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    setCopiedText(null);
  }, [project?.id]);

  // ESC close + lock body scroll while open
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      window.setTimeout(() => setCopiedText(null), 2000);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedText(text);
      window.setTimeout(() => setCopiedText(null), 2000);
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-project-title"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-md dark:bg-black/70"
          />

          {/* Apple Sheet Container */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-sheet border border-black/[0.08] bg-white shadow-apple-sheet sm:rounded-sheet dark:border-white/[0.12] dark:bg-apple-darkSurface"
          >
            {/* Mobile Drag Handle */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />
            </div>

            {/* Sticky Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] px-6 py-4 dark:border-white/[0.08]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                    {project.categoryName}
                  </span>
                  <StatusBadge status={project.status} size="md" />
                  <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-apple-inkTertiary">
                    <Calendar className="h-3 w-3" />
                    更新于 {project.updatedAt}
                  </span>
                </div>
                <h2
                  id="sheet-project-title"
                  className="mt-2.5 text-2xl font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk"
                >
                  {project.title}
                </h2>
                <p className="mt-1 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {project.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭项目详情"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05] text-apple-inkSecondary transition-colors hover:bg-black/[0.1] hover:text-apple-ink dark:bg-white/[0.08] dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.15] dark:hover:text-apple-darkInk"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-3.5">
              {/* Progress Telemetry Box */}
              <div className="rounded-2xl border border-black/[0.05] bg-apple-canvas px-4 py-2.5 dark:border-white/[0.06] dark:bg-black/45">
                <ProgressBar
                  progress={project.progress}
                  status={project.status}
                  labelText={`整体完成度（已完成 ${project.completedMilestones}/${project.totalMilestones} 项里程碑）`}
                  height="md"
                />
              </div>

              {/* Next Step / Paused Blocker Recovery Card */}
              {project.nextStepOrBlocker && (
                <div
                  className={`rounded-2xl border p-4 ${
                    project.status === 'paused'
                      ? 'border-amber-500/25 bg-amber-500/[0.07] dark:border-amber-400/25 dark:bg-amber-400/[0.09]'
                      : project.status === 'active' ||
                          project.status === 'milestone'
                        ? 'border-[#0071E3]/20 bg-[#0071E3]/[0.05] dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.09]'
                        : 'border-black/[0.07] bg-apple-canvas/80 dark:border-white/[0.08] dark:bg-black/40'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold ${
                      project.status === 'paused'
                        ? 'text-amber-800 dark:text-amber-300'
                        : project.status === 'active' ||
                            project.status === 'milestone'
                          ? 'text-apple-blue dark:text-apple-blueDark'
                          : 'text-apple-inkSecondary dark:text-apple-darkInkSecondary'
                    }`}
                  >
                    {project.status === 'paused' ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" />
                        中止卡点与下一步重启入口
                      </>
                    ) : (
                      <>
                        <ArrowRight className="h-3.5 w-3.5" />
                        下一步行动计划
                      </>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-apple-ink dark:text-apple-darkInk">
                    {project.nextStepOrBlocker}
                  </p>
                </div>
              )}

              {/* Overview & Highlights */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  项目概览与核心亮点
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {project.summary}
                </p>

                {project.highlights.length > 0 && (
                  <ul className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {project.highlights.map((hl, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-black/[0.05] bg-apple-canvas/65 px-3 py-2.5 text-xs leading-relaxed text-apple-ink dark:border-white/[0.06] dark:bg-black/35 dark:text-apple-darkInk"
                      >
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Core Quantitative Metrics */}
              {project.metrics.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    核心量化指标
                  </h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-2xl border border-black/[0.06] bg-apple-canvas/85 p-3 dark:border-white/[0.08] dark:bg-black/40"
                      >
                        <p className="text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                          {metric.label}
                        </p>
                        <p className="mt-1 text-lg font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                          {metric.value}
                        </p>
                        {metric.detail && (
                          <p className="mt-0.5 text-[11px] text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {metric.detail}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Milestone Checklist (✓ / ● / ○) */}
              {project.milestones.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    里程碑清单
                  </h3>
                  <ol className="mt-3 space-y-2.5">
                    {project.milestones.map((ms, idx) => {
                      const isCurrent = Boolean(ms.current && !ms.done);
                      return (
                        <li
                          key={`${ms.title}-${idx}`}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                            isCurrent
                              ? project.status === 'paused'
                                ? 'border-amber-500/30 bg-amber-500/[0.07] dark:border-amber-400/30 dark:bg-amber-400/[0.09]'
                                : 'border-[#0071E3]/25 bg-[#0071E3]/[0.06] dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.1]'
                              : 'border-black/[0.05] bg-apple-canvas/60 dark:border-white/[0.06] dark:bg-black/35'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {ms.done ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-[#30D158]" />
                            ) : isCurrent ? (
                              <Disc
                                className={`h-4 w-4 shrink-0 ${
                                  project.status === 'paused'
                                    ? 'text-amber-500 dark:text-amber-400'
                                    : 'text-apple-blue dark:text-apple-blueDark'
                                }`}
                              />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-apple-inkTertiary" />
                            )}
                            <span
                              className={`text-sm ${
                                ms.done
                                  ? 'text-apple-inkSecondary dark:text-apple-darkInkSecondary'
                                  : isCurrent
                                    ? 'font-semibold text-apple-ink dark:text-apple-darkInk'
                                    : 'text-apple-inkTertiary'
                              }`}
                            >
                              {ms.title}
                            </span>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              ms.done
                                ? 'bg-emerald-500/10 text-emerald-700 dark:bg-[#30D158]/15 dark:text-[#30D158]'
                                : isCurrent
                                  ? project.status === 'paused'
                                    ? 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300'
                                    : 'bg-[#0071E3]/15 text-[#0071E3] dark:bg-[#2997FF]/20 dark:text-[#64B5FF]'
                                  : 'bg-black/[0.05] text-apple-inkTertiary dark:bg-white/[0.07]'
                            }`}
                          >
                            {ms.done
                              ? '已完成'
                              : isCurrent
                                ? project.status === 'paused'
                                  ? '当前卡点'
                                  : '推进中'
                                : '待办'}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              {/* Tech Stack */}
              {project.techStack.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    核心技术栈
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/[0.07] bg-apple-canvas px-3 py-1 text-xs font-medium text-apple-inkSecondary dark:border-white/[0.08] dark:bg-black/45 dark:text-apple-darkInkSecondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sheet Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-apple-canvas/75 px-6 py-4 dark:border-white/[0.08] dark:bg-black/40">
              <div className="flex flex-wrap items-center gap-2">
                {project.repoUrl ? (
                  <>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-apple-ink px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-black"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub 仓库直达
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(project.repoUrl!)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-3.5 py-2 text-xs font-medium text-apple-ink transition-colors hover:bg-black/[0.03] dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk"
                    >
                      {copiedText === project.repoUrl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          已复制链接
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          复制仓库地址
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-apple-inkSecondary dark:border-white/[0.1] dark:bg-apple-darkElevated dark:text-apple-darkInkSecondary">
                      <FolderGit2 className="h-3.5 w-3.5" />
                      本地 Git 就绪 · 待推送
                    </span>
                    {project.suggestedRepoUrl && (
                      <button
                        type="button"
                        onClick={() => handleCopy(project.suggestedRepoUrl!)}
                        title={project.suggestedRepoUrl}
                        className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-2 text-xs font-medium text-white transition-all hover:bg-[#0077ED] active:scale-[0.98] dark:bg-apple-blueDark dark:text-black"
                      >
                        {copiedText === project.suggestedRepoUrl ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            已复制建议地址
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            复制建议仓库：
                            <span className="font-mono text-[11px] opacity-90">
                              {project.suggestedRepoUrl.replace(
                                'https://github.com/',
                                ''
                              )}
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-apple-blueDark dark:text-black"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    在线预览
                  </a>
                )}
                {project.docsUrl && (
                  <a
                    href={project.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-4 py-2 text-xs font-medium text-apple-ink hover:bg-black/[0.03] dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    项目文档
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-3.5 py-2 text-xs font-medium text-apple-inkSecondary transition-colors hover:bg-black/[0.05] hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.08] dark:hover:text-apple-darkInk"
              >
                关闭
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
