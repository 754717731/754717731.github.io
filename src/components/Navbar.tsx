import React from 'react';
import { Github, Moon, PauseCircle, Sun } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';
import type { ProfileInfo } from '../types/portfolio';

interface NavbarProps {
  profile: ProfileInfo;
  theme: Theme;
  pausedCount: number;
  onToggleTheme: () => void;
  onJumpToPaused: () => void;
}

const NAV_ITEMS = [
  { label: '概览', href: '#overview' },
  { label: '旗舰聚焦', href: '#bento' },
  { label: '项目矩阵', href: '#projects' },
];

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  theme,
  pausedCount,
  onToggleTheme,
  onJumpToPaused,
}) => {
  return (
    <header className="sticky top-0 z-40 apple-glass border-b border-black/[0.06] dark:border-white/[0.08]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#overview"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-apple-ink text-xs font-bold text-white transition-transform duration-200 group-hover:scale-105 dark:bg-white dark:text-black">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </span>
          <span>{profile.displayName}</span>
          <span className="hidden text-xs font-normal text-apple-inkTertiary sm:inline">
            / Progress Hub
          </span>
        </a>

        {/* Navigation links */}
        <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-apple-inkSecondary transition-colors hover:bg-black/[0.04] hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:bg-white/[0.08] dark:hover:text-apple-darkInk"
            >
              {item.label}
            </a>
          ))}
          {pausedCount > 0 && (
            <button
              type="button"
              onClick={onJumpToPaused}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-400/15"
            >
              <PauseCircle className="h-3.5 w-3.5" />
              搁置追踪
              <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                {pausedCount}
              </span>
            </button>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="访问 GitHub 主页"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/80 px-3 py-1.5 text-xs font-medium text-apple-ink transition-colors hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
          >
            <Github className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换至浅色模式' : '切换至深色模式'}
            title={theme === 'dark' ? '切换至浅色模式' : '切换至深色模式'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white/80 text-apple-ink transition-all hover:bg-white active:scale-95 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-apple-darkInk dark:hover:bg-white/[0.12]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
