import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  CornerDownLeft,
  FolderGit2,
  Milestone,
  PauseCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { NormalizedProjectItem } from '../types/portfolio';
import { StatusBadge } from './StatusBadge';

interface SpotlightSearchProps {
  open: boolean;
  projects: NormalizedProjectItem[];
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onNavigateRoadmap: () => void;
  onNavigateRepos: () => void;
}

interface SearchHit {
  project: NormalizedProjectItem;
  score: number;
  matchTag: string;
  snippet: string;
}

function evaluateProjectMatch(
  project: NormalizedProjectItem,
  keyword: string
): SearchHit | null {
  const q = keyword.toLowerCase();
  const titleText = `${project.title} ${project.titleEn ?? ''}`.toLowerCase();
  if (titleText.includes(q)) {
    return {
      project,
      score: 100,
      matchTag: '项目标题',
      snippet: project.subtitle,
    };
  }

  const techMatch = project.techStack.find((t) => t.toLowerCase().includes(q));
  if (techMatch) {
    return {
      project,
      score: 86,
      matchTag: `技术栈 · ${techMatch}`,
      snippet: project.subtitle,
    };
  }

  const metricMatch = project.metrics.find(
    (m) =>
      m.label.toLowerCase().includes(q) ||
      m.value.toLowerCase().includes(q) ||
      (m.detail ?? '').toLowerCase().includes(q)
  );
  if (metricMatch) {
    return {
      project,
      score: 82,
      matchTag: `核心指标 · ${metricMatch.value}`,
      snippet: `${metricMatch.label}：${metricMatch.value}${metricMatch.detail ? `（${metricMatch.detail}）` : ''}`,
    };
  }

  const codeMatch = project.deepDossier.codebaseMap.find(
    (node) =>
      node.path.toLowerCase().includes(q) ||
      node.description.toLowerCase().includes(q) ||
      (node.role ?? '').toLowerCase().includes(q)
  );
  if (codeMatch) {
    return {
      project,
      score: 78,
      matchTag: `代码模块 · ${codeMatch.path}`,
      snippet: codeMatch.description,
    };
  }

  const moduleMatch = project.deepDossier.architecture.coreModules.find(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.details.toLowerCase().includes(q) ||
      (m.path ?? '').toLowerCase().includes(q)
  );
  if (moduleMatch) {
    return {
      project,
      score: 76,
      matchTag: `架构组件 · ${moduleMatch.name}`,
      snippet: moduleMatch.details,
    };
  }

  const blockerText = `${project.nextStepOrBlocker} ${project.deepDossier.actionPlaybook.currentStateDiagnosis}`;
  if (blockerText.toLowerCase().includes(q)) {
    return {
      project,
      score: 74,
      matchTag: '卡点与重启坐标',
      snippet: project.nextStepOrBlocker || project.deepDossier.actionPlaybook.currentStateDiagnosis,
    };
  }

  const findingMatch = project.deepDossier.quantitativeResults.keyFindings.find(
    (f) =>
      f.title.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      (f.metric ?? '').toLowerCase().includes(q)
  );
  if (findingMatch) {
    return {
      project,
      score: 70,
      matchTag: '科学发现 / 基准',
      snippet: `${findingMatch.title} — ${findingMatch.description}`,
    };
  }

  const fallbackPool = [
    project.subtitle,
    project.summary,
    project.categoryName,
    project.deepDossier.executiveSummary,
    ...project.highlights,
    ...project.milestones.map((m) => m.title),
    ...project.deepDossier.actionPlaybook.entryFilesToReadFirst.map(
      (f) => `${f.path} ${f.reason}`
    ),
    ...project.deepDossier.actionPlaybook.nextActionChecklist.map((c) => c.task),
  ];

  const matchedLine = fallbackPool.find((text) =>
    text.toLowerCase().includes(q)
  );
  if (matchedLine) {
    return {
      project,
      score: 60,
      matchTag: '深度档案全文',
      snippet: matchedLine,
    };
  }

  return null;
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({
  open,
  projects,
  onClose,
  onSelectProject,
  onNavigateRoadmap,
  onNavigateRepos,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo<SearchHit[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return [...projects]
        .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
        .slice(0, 8)
        .map((project) => ({
          project,
          score: project.priority ?? 0,
          matchTag: project.featured ? '旗舰项目' : project.categoryName,
          snippet: project.subtitle,
        }));
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const hits: SearchHit[] = [];

    for (const project of projects) {
      let bestHit: SearchHit | null = null;
      let matchedAll = true;

      for (const token of tokens) {
        const hit = evaluateProjectMatch(project, token);
        if (!hit) {
          matchedAll = false;
          break;
        }
        if (!bestHit || hit.score > bestHit.score) {
          bestHit = hit;
        }
      }

      if (matchedAll && bestHit) {
        hits.push(bestHit);
      }
    }

    return hits.sort(
      (a, b) =>
        b.score - a.score || (b.project.priority ?? 0) - (a.project.priority ?? 0)
    );
  }, [projects, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev + 1) % results.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0
            ? 0
            : (prev - 1 + results.length) % results.length
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        onSelectProject(results[activeIndex].project.id);
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, results, activeIndex, onClose, onSelectProject]);

  const pausedCount = useMemo(
    () => projects.filter((p) => p.status === 'paused').length,
    [projects]
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh] sm:pt-[13vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Apple Spotlight 全局项目搜索"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-md dark:bg-black/70"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[76vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-black/[0.09] bg-white/95 shadow-apple-sheet backdrop-blur-2xl dark:border-white/[0.14] dark:bg-[#161618]/95"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-black/[0.07] px-5 py-4 dark:border-white/[0.09]">
              <Search className="h-5 w-5 shrink-0 text-apple-blue dark:text-apple-blueDark" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`跨 ${projects.length} 个项目实时检索：项目名、技术栈、指标数值、代码路径或卡点…`}
                className="flex-1 bg-transparent text-[15px] text-apple-ink placeholder:text-apple-inkTertiary focus:outline-none dark:text-apple-darkInk"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清空输入"
                  className="rounded-full p-1 text-apple-inkTertiary hover:bg-black/[0.06] hover:text-apple-ink dark:hover:bg-white/[0.1]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-black/[0.08] bg-black/[0.03] px-2 py-0.5 font-mono text-[11px] text-apple-inkTertiary hover:text-apple-ink dark:border-white/[0.12] dark:bg-white/[0.06]"
              >
                ESC
              </button>
            </div>

            {/* Quick View Jumps when Query is Empty */}
            {!query.trim() && (
              <div className="grid grid-cols-2 gap-2 border-b border-black/[0.06] bg-apple-canvas/60 px-4 py-3 dark:border-white/[0.07] dark:bg-black/30">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmap();
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white px-3.5 py-2.5 text-left transition-all hover:border-amber-500/40 dark:border-white/[0.08] dark:bg-apple-darkSurface dark:hover:border-amber-400/40"
                >
                  <div className="flex items-center gap-2.5">
                    <Milestone className="h-4 w-4 text-amber-500" />
                    <div>
                      <p className="text-xs font-semibold text-apple-ink dark:text-apple-darkInk">
                        演进与重启中枢
                      </p>
                      <p className="text-[11px] text-apple-inkTertiary">
                        横向对比 {pausedCount} 个搁置项目
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-apple-inkTertiary" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateRepos();
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white px-3.5 py-2.5 text-left transition-all hover:border-apple-blue/40 dark:border-white/[0.08] dark:bg-apple-darkSurface dark:hover:border-apple-blueDark/40"
                >
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="h-4 w-4 text-apple-blue dark:text-apple-blueDark" />
                    <div>
                      <p className="text-xs font-semibold text-apple-ink dark:text-apple-darkInk">
                        GitHub 仓库总览
                      </p>
                      <p className="text-[11px] text-apple-inkTertiary">
                        按 Public / Private 筛选源码
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-apple-inkTertiary" />
                </button>
              </div>
            )}

            {/* Results List */}
            <div className="flex-1 overflow-y-auto p-2.5">
              <div className="mb-1.5 flex items-center justify-between px-2.5 text-[11px] font-medium text-apple-inkTertiary">
                <span>
                  {query.trim()
                    ? `找到 ${results.length} 个匹配项目`
                    : '推荐直达项目深度专页'}
                </span>
                <span className="hidden sm:inline">
                  支持搜索技术栈、AUROC / ppm 指标、文件路径或卡点
                </span>
              </div>

              {results.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <p className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                    未找到包含 “{query}” 的项目或模块
                  </p>
                  <p className="mt-1 text-xs text-apple-inkTertiary">
                    试试搜索 Qwen3、SAR、WSL2、AUROC、PyTorch、nullspace 或 DEIM
                  </p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((hit, idx) => {
                    const selected = idx === activeIndex;
                    const p = hit.project;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSelectProject(p.id);
                            onClose();
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                            selected
                              ? 'bg-[#0071E3]/[0.09] dark:bg-[#2997FF]/[0.15]'
                              : 'hover:bg-black/[0.035] dark:hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-apple-ink dark:text-apple-darkInk">
                                {p.title}
                              </span>
                              <StatusBadge status={p.status} />
                              <span className="inline-flex items-center gap-1 rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                                {hit.matchTag.startsWith('代码') ? (
                                  <Code2 className="h-2.5 w-2.5" />
                                ) : p.status === 'paused' &&
                                  hit.matchTag.includes('卡点') ? (
                                  <PauseCircle className="h-2.5 w-2.5 text-amber-500" />
                                ) : (
                                  <Sparkles className="h-2.5 w-2.5 text-apple-blue dark:text-apple-blueDark" />
                                )}
                                {hit.matchTag}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                              {hit.snippet}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 pt-0.5">
                            <span className="text-xs font-semibold tabular-nums text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                              {p.progress}%
                            </span>
                            {selected && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-apple-blue px-2 py-0.5 text-[10px] font-medium text-white dark:bg-apple-blueDark dark:text-black">
                                打开
                                <CornerDownLeft className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-black/[0.06] bg-apple-canvas/70 px-4 py-2 text-[11px] text-apple-inkTertiary dark:border-white/[0.08] dark:bg-black/40">
              <div className="flex items-center gap-3">
                <span>↑↓ 选择</span>
                <span>↵ 进入项目深度专页</span>
                <span>ESC 关闭</span>
              </div>
              <span className="tabular-nums">Spotlight · {projects.length} Projects</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
