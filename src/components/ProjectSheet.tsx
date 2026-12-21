import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Github,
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
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-md dark:bg-black/65"
          />

          {/* Apple Sheet Container */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-sheet border border-black/[0.08] bg-white shadow-apple-sheet sm:rounded-sheet dark:border-white/[0.12] dark:bg-apple-darkSurface"
          >
            {/* Mobile Drag Indicator */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />
            </div>

            {/* Sticky Sheet Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] px-6 py-5 dark:border-white/[0.08]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                    {project.domain}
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
                  {project.name}
                </h2>
                <p className="mt-1 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {project.tagline}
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
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Progress Bar */}
              <div className="rounded-2xl bg-apple-canvas p-4 dark:bg-black/40">
                <ProgressBar
                  progress={project.progress}
                  status={project.status}
                  height="md"
                />
                {project.startedAt && (
                  <p className="mt-2 text-[11px] tabular-nums text-apple-inkTertiary">
                    启动时间：{project.startedAt}
                  </p>
                )}
              </div>

              {/* Overview Summary */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  项目概览
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                  {project.summary}
                </p>
              </div>

              {/* Core Metrics */}
              {project.metrics.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    核心指标
                  </h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-2xl border border-black/[0.06] bg-apple-canvas/80 p-3.5 dark:border-white/[0.08] dark:bg-black/35"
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

              {/* Progress Timeline */}
              {project.timeline.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    进度时间轴
                  </h3>
                  <ol className="mt-3 space-y-4 border-l border-black/[0.08] pl-5 dark:border-white/[0.12]">
                    {project.timeline.map((item, idx) => (
                      <li key={`${item.date}-${idx}`} className="relative">
                        <span className="absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white dark:bg-apple-darkSurface">
                          {item.completed !== false ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-apple-inkTertiary" />
                          )}
                        </span>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-medium text-apple-ink dark:text-apple-darkInk">
                            {item.title}
                          </p>
                          <span className="text-xs tabular-nums text-apple-inkTertiary">
                            {item.date}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                            {item.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Blockers & Next Steps */}
              {(project.blockers.length > 0 || project.nextSteps.length > 0) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Blockers */}
                  <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 dark:border-amber-400/20 dark:bg-amber-400/[0.08]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      当前卡点 / 风险
                    </div>
                    {project.blockers.length === 0 ? (
                      <p className="mt-2 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                        暂无阻塞项，推进顺畅。
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-apple-ink dark:text-apple-darkInk">
                        {project.blockers.map((b, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Next Steps */}
                  <div className="rounded-2xl border border-[#0071E3]/15 bg-[#0071E3]/[0.05] p-4 dark:border-[#2997FF]/20 dark:bg-[#2997FF]/[0.08]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-apple-blue dark:text-apple-blueDark">
                      <ArrowRight className="h-3.5 w-3.5" />
                      下一步计划
                    </div>
                    {project.nextSteps.length === 0 ? (
                      <p className="mt-2 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                        当前阶段任务已全部完成。
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-apple-ink dark:text-apple-darkInk">
                        {project.nextSteps.map((step, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-apple-blue dark:bg-apple-blueDark" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* Tech Stack */}
              {project.techStack.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                    技术栈
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/[0.07] bg-apple-canvas px-3 py-1 text-xs font-medium text-apple-inkSecondary dark:border-white/[0.08] dark:bg-black/40 dark:text-apple-darkInkSecondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sheet Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-apple-canvas/60 px-6 py-4 dark:border-white/[0.08] dark:bg-black/30">
              <div className="flex flex-wrap items-center gap-2">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-apple-ink px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub 仓库直达
                  </a>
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
