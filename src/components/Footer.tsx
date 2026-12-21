import React from 'react';
import { Github } from 'lucide-react';
import type { OssCredit, ProfileInfo } from '../types/portfolio';

interface FooterProps {
  profile: ProfileInfo;
  generatedAt: string;
  projectCount: number;
  ossCredits?: OssCredit[];
}

export const Footer: React.FC<FooterProps> = ({
  profile,
  generatedAt,
  projectCount,
  ossCredits = [],
}) => {
  return (
    <footer className="mt-10 border-t border-black/[0.06] py-10 dark:border-white/[0.08]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
              {profile.displayName}
              <span className="ml-2 text-xs font-normal text-apple-inkTertiary">
                · {profile.affiliation}
              </span>
            </p>
            <p className="mt-1 text-xs text-apple-inkTertiary">
              MIT License · 纯静态构建 · 共收录 {projectCount} 个项目 · 数据快照{' '}
              {generatedAt}
            </p>
          </div>

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-apple-inkSecondary transition-colors hover:text-apple-ink dark:text-apple-darkInkSecondary dark:hover:text-apple-darkInk"
          >
            <Github className="h-3.5 w-3.5" />
            {profile.githubUrl.replace(/^https?:\/\//, '')}
          </a>
        </div>

        {ossCredits.length > 0 && (
          <div className="mt-6 border-t border-black/[0.05] pt-5 dark:border-white/[0.06]">
            <p className="text-[11px] font-medium text-apple-inkTertiary">
              开源设计致谢（MIT）：
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
              {ossCredits.map((credit) => (
                <a
                  key={credit.name}
                  href={credit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-apple-inkSecondary underline-offset-4 transition-colors hover:text-apple-blue hover:underline dark:text-apple-darkInkSecondary dark:hover:text-apple-blueDark"
                >
                  {credit.name} ({credit.license})
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </footer>
  );
};
