import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FolderGit2,
  GitBranch,
  Github,
  Globe,
  Lock,
  Search,
  X,
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';
import {
  extractRepoSlug,
  getRepoVisibilityLabel,
} from '../lib/loadSiteData';
import type {
  CategoryInfo,
  NormalizedProjectItem,
  ProfileInfo,
} from '../types/portfolio';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface ReposPageProps {
  profile: ProfileInfo;
  categories: CategoryInfo[];
  projects: NormalizedProjectItem[];
  onSelectProject: (projectId: string) => void;
}

type VisibilityFilter = 'all' | 'public' | 'private' | 'local-ready';

export const ReposPage: React.FC<ReposPageProps> = ({
  profile,
  categories,
  projects,
  onSelectProject,
}) => {
  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    let publicCount = 0;
    let privateCount = 0;
    let localCount = 0;
    let secondaryCount = 0;

    for (const p of projects) {
      secondaryCount += p.secondaryRepoUrls.length;
      if (!p.repoUrl || p.repoVisibility === 'local-ready') {
        localCount += 1;
      } else if (p.repoVisibility === 'private') {
        privateCount += 1;
      } else {
        publicCount += 1;
      }
    }

    return {
      total: projects.length,
      linkedTotal: publicCount + privateCount,
      publicCount,
      privateCount,
      localCount,
      secondaryCount,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const kw = query.trim().toLowerCase();

    return projects.filter((p) => {
      const effectiveVis: VisibilityFilter =
        !p.repoUrl || p.repoVisibility === 'local-ready'
          ? 'local-ready'
          : p.repoVisibility === 'private'
            ? 'private'
            : 'public';

      if (visibilityFilter !== 'all' && effectiveVis !== visibilityFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && p.category !== categoryFilter) {
        return false;
      }
      if (!kw) return true;

      const haystack = [
        p.title,
        p.titleEn ?? '',
        p.subtitle,
        p.categoryName,
        p.repoUrl ?? '',
        p.suggestedRepoUrl ?? '',
        ...p.techStack,
        ...p.secondaryRepoUrls.map((s) => `${s.label} ${s.url}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(kw);
    });
  }, [projects, visibilityFilter, categoryFilter, query]);

  const handleCopy = async (key: string, url: string) => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const githubAccountHandle =
    profile.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\/+$/, '') ||
    '754717731';

  return (
    <div className="pb-16 pt-8 sm:pt-11">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ============================================================== */}
        {/* Page Header                                                    */}
        {/* ============================================================== */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/90 px-3 py-1 text-xs font-semibold text-apple-ink shadow-sm dark:border-white/[0.12] dark:bg-apple-darkSurface dark:text-apple-darkInk">
              <Github className="h-3.5 w-3.5" />
              GitHub Repository Directory · @{githubAccountHandle}
            </div>
            <h1 className="apple-headline-gradient mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
              GitHub 代码仓库全景总览
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-apple-inkSecondary sm:text-base dark:text-apple-darkInkSecondary">
              统一索引全部 {stats.total} 个项目的代码仓库与可见性状态：通用工具与工程项目以{' '}
              <strong className="font-semibold text-emerald-700 dark:text-[#30D158]">
                Public 开源
              </strong>{' '}
              对外发布，在研核心科研课题以{' '}
              <strong className="font-semibold text-purple-700 dark:text-purple-300">
                Private 科研私仓
              </strong>{' '}
              托管（保护首发与双盲审稿）。
            </p>
          </div>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-apple-ink px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 dark:bg-white dark:text-black"
          >
            <Github className="h-4 w-4" />
            打开 GitHub 主页
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* ============================================================== */}
        {/* Telemetry Summary Cards                                        */}
        {/* ============================================================== */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setVisibilityFilter('all')}
            className={`apple-card apple-card-interactive rounded-2xl p-4 text-left ${
              visibilityFilter === 'all'
                ? 'ring-2 ring-apple-blue/40 dark:ring-apple-blueDark/50'
                : ''
            }`}
          >
            <span className="text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              已登记项目仓库
            </span>
            <p className="mt-1.5 text-3xl font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
              {stats.total}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary">
              含 {stats.secondaryCount} 个关联子仓
            </p>
          </button>

          <button
            type="button"
            onClick={() => setVisibilityFilter('public')}
            className={`apple-card apple-card-interactive rounded-2xl p-4 text-left ${
              visibilityFilter === 'public'
                ? 'ring-2 ring-emerald-500/50'
                : ''
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-[#30D158]">
              <Globe className="h-3.5 w-3.5" />
              Public 开源仓库
            </span>
            <p className="mt-1.5 text-3xl font-semibold tabular-nums text-emerald-600 dark:text-[#30D158]">
              {stats.publicCount}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary">
              公开可访问与克隆
            </p>
          </button>

          <button
            type="button"
            onClick={() => setVisibilityFilter('private')}
            className={`apple-card apple-card-interactive rounded-2xl p-4 text-left ${
              visibilityFilter === 'private'
                ? 'ring-2 ring-purple-500/50'
                : ''
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 dark:text-purple-300">
              <Lock className="h-3.5 w-3.5" />
              Private 科研私仓
            </span>
            <p className="mt-1.5 text-3xl font-semibold tabular-nums text-purple-600 dark:text-purple-300">
              {stats.privateCount}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary">
              登录账号即可直达源码
            </p>
          </button>

          <button
            type="button"
            onClick={() => setVisibilityFilter('local-ready')}
            className={`apple-card apple-card-interactive rounded-2xl p-4 text-left ${
              visibilityFilter === 'local-ready'
                ? 'ring-2 ring-apple-ink/30 dark:ring-white/30'
                : ''
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              <FolderGit2 className="h-3.5 w-3.5" />
              本地 Git 就绪
            </span>
            <p className="mt-1.5 text-3xl font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
              {stats.localCount}
            </p>
            <p className="mt-1 text-[11px] text-apple-inkTertiary">
              待绑定远端或同步推送
            </p>
          </button>
        </div>

        {/* ============================================================== */}
        {/* Filter Toolbar                                                 */}
        {/* ============================================================== */}
        <div className="apple-card mt-6 space-y-3.5 rounded-bento p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-inkTertiary" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="按仓库名、项目名称或技术栈筛选…"
                aria-label="筛选代码仓库"
                className="w-full rounded-xl border border-black/[0.08] bg-apple-canvas py-2 pl-10 pr-9 text-sm text-apple-ink placeholder:text-apple-inkTertiary focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 dark:border-white/[0.1] dark:bg-black/55 dark:text-apple-darkInk"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清空筛选"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-apple-inkTertiary hover:bg-black/[0.06]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-[14px] bg-apple-canvas p-1 dark:bg-black/60">
              {(
                [
                  { key: 'all', label: `全部 (${stats.total})` },
                  { key: 'public', label: `Public (${stats.publicCount})` },
                  { key: 'private', label: `Private (${stats.privateCount})` },
                  { key: 'local-ready', label: `本地 (${stats.localCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setVisibilityFilter(tab.key)}
                  className={`rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all ${
                    visibilityFilter === tab.key
                      ? 'bg-white text-apple-ink shadow-sm dark:bg-apple-darkElevated dark:text-apple-darkInk'
                      : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Domain Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.05] pt-3 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                categoryFilter === 'all'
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
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                    : 'border border-black/[0.08] bg-white text-apple-inkSecondary dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInkSecondary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* Repository Matrix Grid                                         */}
        {/* ============================================================== */}
        {filteredProjects.length === 0 ? (
          <div className="apple-card mt-6 rounded-bento px-6 py-16 text-center">
            <p className="text-base font-semibold text-apple-ink dark:text-apple-darkInk">
              当前筛选条件下暂无匹配仓库
            </p>
            <button
              type="button"
              onClick={() => {
                setVisibilityFilter('all');
                setCategoryFilter('all');
                setQuery('');
              }}
              className="mt-4 rounded-full bg-apple-blue px-4 py-2 text-xs font-medium text-white dark:bg-apple-blueDark dark:text-black"
            >
              查看全部仓库
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProjects.map((project) => {
              const repoInfo = getRepoVisibilityLabel(
                project.repoVisibility,
                Boolean(project.repoUrl)
              );
              const displayUrl = project.repoUrl ?? project.suggestedRepoUrl;
              const slug = extractRepoSlug(displayUrl) || project.id;
              const copyKey = `repo-${project.id}`;

              return (
                <div
                  key={project.id}
                  className="apple-card apple-card-interactive flex flex-col justify-between rounded-bento p-5"
                >
                  <div>
                    {/* Top Row: Visibility Pill + Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          repoInfo.isPublic
                            ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-[#30D158]/25 dark:bg-[#30D158]/15 dark:text-[#30D158]'
                            : repoInfo.isPrivate
                              ? 'border-purple-500/25 bg-purple-500/10 text-purple-700 dark:border-purple-400/25 dark:bg-purple-400/15 dark:text-purple-300'
                              : 'border-black/[0.08] bg-black/[0.04] text-apple-inkSecondary dark:border-white/[0.1] dark:bg-white/[0.07] dark:text-apple-darkInkSecondary'
                        }`}
                      >
                        {repoInfo.isPublic ? (
                          <Globe className="h-3 w-3" />
                        ) : repoInfo.isPrivate ? (
                          <Lock className="h-3 w-3" />
                        ) : (
                          <FolderGit2 className="h-3 w-3" />
                        )}
                        {repoInfo.full}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-apple-inkTertiary">
                          {project.categoryName}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>
                    </div>

                    {/* Repo Slug Bar */}
                    <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-apple-canvas/85 px-3 py-2 dark:border-white/[0.08] dark:bg-black/45">
                      <code className="truncate font-mono text-xs font-semibold text-apple-ink dark:text-apple-darkInk">
                        {slug}
                      </code>
                      {displayUrl && (
                        <button
                          type="button"
                          onClick={() => handleCopy(copyKey, displayUrl)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-apple-inkSecondary hover:bg-black/[0.05] hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.08]"
                        >
                          {copiedId === copyKey ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              已复制
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              复制 URL
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Project Title & Subtitle */}
                    <h3 className="mt-3.5 text-lg font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                      {project.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                      {project.subtitle}
                    </p>

                    {/* Tech Stack */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-black/[0.045] px-2 py-0.5 text-[10.5px] font-medium text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Secondary Repos */}
                    {project.secondaryRepoUrls.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.secondaryRepoUrls.map((sec) => (
                          <a
                            key={sec.url}
                            href={sec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[10.5px] font-medium text-apple-blue hover:border-apple-blue/40 dark:border-white/[0.12] dark:bg-black/40 dark:text-apple-blueDark"
                          >
                            <GitBranch className="h-2.5 w-2.5" />
                            {sec.label}
                            <ArrowUpRight className="h-2.5 w-2.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Progress & Bottom Actions */}
                  <div className="mt-4 space-y-3 border-t border-black/[0.05] pt-3.5 dark:border-white/[0.07]">
                    <ProgressBar
                      progress={project.progress}
                      status={project.status}
                      labelText={`完成度 · 更新于 ${project.updatedAt}`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium shadow-sm transition-opacity hover:opacity-90 ${
                            repoInfo.isPrivate
                              ? 'bg-purple-600 text-white dark:bg-purple-500'
                              : 'bg-apple-ink text-white dark:bg-white dark:text-black'
                          }`}
                        >
                          <Github className="h-3.5 w-3.5" />
                          打开 GitHub 仓库
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-apple-inkTertiary">
                          <FolderGit2 className="h-3.5 w-3.5" />
                          等待同步至远端
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectProject(project.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-black/[0.09] bg-white px-3.5 py-1.5 text-xs font-medium text-apple-ink transition-colors hover:border-apple-blue/40 hover:text-apple-blue dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk dark:hover:border-apple-blueDark/40 dark:hover:text-apple-blueDark"
                      >
                        项目深度专页
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
