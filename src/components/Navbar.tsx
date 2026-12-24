import React from 'react';
import {
  FolderGit2,
  Github,
  LayoutGrid,
  Lightbulb,
  Milestone,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import type { AppRoute } from '../hooks/useHashRoute';
import type { Theme } from '../hooks/useTheme';
import type { ProfileInfo } from '../types/portfolio';

interface NavbarProps {
  profile: ProfileInfo;
  theme: Theme;
  route: AppRoute;
  pausedCount: number;
  repoCount: number;
  totalProjects: number;
  ideasCount: number;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onNavigateRoadmap: () => void;
  onNavigateRepos: () => void;
  onNavigateIdeas: () => void;
  onOpenSpotlight: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  theme,
  route,
  pausedCount,
  repoCount,
  totalProjects,
  ideasCount,
  onToggleTheme,
  onNavigateHome,
  onNavigateRoadmap,
  onNavigateRepos,
  onNavigateIdeas,
  onOpenSpotlight,
}) => {
  const isHome = route.view === 'home';
  const isRoadmap = route.view === 'roadmap';
  const isRepos = route.view === 'repos';
  const isIdeas = route.view === 'ideas' || route.view === 'idea';

  const navItems = [
    {
      key: 'home',
      label: '概览矩阵',
      shortLabel: '概览',
      active: isHome,
      onClick: onNavigateHome,
      icon: <LayoutGrid className="h-3.5 w-3.5 shrink-0" />,
      badge: `${totalProjects}`,
      badgeClass:
        'bg-black/[0.06] text-apple-inkSecondary dark:bg-white/[0.1] dark:text-apple-darkInkSecondary',
    },
    {
      key: 'ideas',
      label: '想法孵化池',
      shortLabel: '想法池',
      active: isIdeas,
      onClick: onNavigateIdeas,
      icon: <Lightbulb className="h-3.5 w-3.5 shrink-0" />,
      badge: `${ideasCount}`,
      badgeClass:
        'bg-purple-500/15 text-purple-700 dark:bg-purple-400/20 dark:text-purple-300',
    },
    {
      key: 'roadmap',
      label: '演进重启',
      shortLabel: '演进重启',
      active: isRoadmap,
      onClick: onNavigateRoadmap,
      icon: <Milestone className="h-3.5 w-3.5 shrink-0" />,
      badge: pausedCount > 0 ? `${pausedCount} 搁置` : undefined,
      badgeClass:
        'bg-amber-500/15 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300',
    },
    {
      key: 'repos',
      label: '仓库总览',
      shortLabel: '仓库总览',
      active: isRepos,
      onClick: onNavigateRepos,
      icon: <FolderGit2 className="h-3.5 w-3.5 shrink-0" />,
      badge: `${repoCount}/${totalProjects}`,
      badgeClass:
        'bg-[#0071E3]/10 text-[#0071E3] dark:bg-[#2997FF]/15 dark:text-[#64B5FF]',
    },
  ];

  return (
    <header className="sticky top-0 z-40 apple-glass border-b border-black/[0.06] dark:border-white/[0.08]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="group flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-apple-ink text-xs font-bold text-white transition-transform duration-200 group-hover:scale-105 dark:bg-white dark:text-black">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </span>
          <span>{profile.displayName}</span>
          <span className="hidden whitespace-nowrap text-xs font-normal text-apple-inkTertiary 2xl:inline">
            / Progress Hub
          </span>
        </button>

        {/* Primary View Tabs (Desktop) */}
        <nav
          aria-label="主视图导航"
          className="hidden shrink-0 items-center gap-1 rounded-full border border-black/[0.06] bg-black/[0.035] p-1 md:flex dark:border-white/[0.08] dark:bg-white/[0.05]"
        >
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all ${
                item.active
                  ? 'bg-white text-apple-ink shadow-sm dark:bg-apple-darkElevated dark:text-apple-darkInk'
                  : 'text-apple-inkSecondary hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${item.badgeClass}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Right Actions: Spotlight + GitHub + Theme */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="打开全局聚光灯搜索 (Ctrl+K)"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.08] bg-white/85 px-3 py-1.5 text-xs text-apple-inkSecondary transition-all hover:border-black/[0.16] hover:bg-white hover:text-apple-ink active:scale-[0.98] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary dark:hover:border-white/[0.22] dark:hover:bg-white/[0.12] dark:hover:text-apple-darkInk"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">检索</span>
            <kbd className="rounded-md border border-black/[0.08] bg-black/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-medium text-apple-inkTertiary dark:border-white/[0.12] dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
              ⌘K
            </kbd>
          </button>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="访问 GitHub 主页"
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.08] bg-white/85 px-3 py-1.5 text-xs font-medium text-apple-ink transition-colors hover:bg-white sm:inline-flex dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
          >
            <Github className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">GitHub</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换至浅色模式' : '切换至深色模式'}
            title={theme === 'dark' ? '切换至浅色模式' : '切换至深色模式'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/85 text-apple-ink transition-all hover:bg-white active:scale-95 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-t border-black/[0.05] px-4 py-1.5 md:hidden dark:border-white/[0.07]">
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
              item.active
                ? 'bg-apple-ink text-white dark:bg-white dark:text-black'
                : 'bg-black/[0.04] text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary'
            }`}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </div>
    </header>
  );
};
