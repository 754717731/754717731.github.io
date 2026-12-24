import React from 'react';
import {
  ArrowRight,
  Cpu,
  Globe,
  Lightbulb,
  Lock,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import type { NormalizedIdeaItem } from '../types/portfolio';
import { IdeaMaturityRing, IdeaStatusBadge } from './IdeaStatusBadge';

interface IdeaHomeSpotlightProps {
  ideas: NormalizedIdeaItem[];
  onNavigateIdeas: () => void;
  onSelectIdea: (ideaId: string) => void;
}

export const IdeaHomeSpotlight: React.FC<IdeaHomeSpotlightProps> = ({
  ideas,
  onNavigateIdeas,
  onSelectIdea,
}) => {
  if (ideas.length === 0) return null;

  const latestIdeas = [...ideas]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 2);

  return (
    <section className="py-4 sm:py-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="apple-card relative overflow-hidden rounded-bento p-6 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0071E3]/[0.07] via-purple-500/[0.03] to-transparent dark:from-[#2997FF]/[0.13] dark:via-purple-400/[0.05]"
          />

          <div className="relative z-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0071E3]/20 bg-[#0071E3]/[0.08] px-3 py-0.5 text-[11px] font-semibold text-apple-blue dark:border-[#2997FF]/25 dark:bg-[#2997FF]/[0.14] dark:text-apple-blueDark">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Idea Incubation Vault · 想法孵化池</span>
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-apple-ink sm:text-2xl dark:text-apple-darkInk">
                  最新头脑风暴与前沿课题推演
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-apple-inkSecondary sm:text-sm dark:text-apple-darkInkSecondary">
                  完整记录立项前每一轮灵感碰撞、架构模块拆解与可行性论证，支持成熟后一键转化为正式项目。
                </p>
              </div>

              <button
                type="button"
                onClick={onNavigateIdeas}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-black/[0.09] bg-white px-4 py-2 text-xs font-semibold text-apple-ink shadow-sm transition-all hover:border-apple-blue/40 hover:text-apple-blue active:scale-[0.98] dark:border-white/[0.14] dark:bg-apple-darkElevated dark:text-apple-darkInk dark:hover:border-apple-blueDark/40 dark:hover:text-apple-blueDark"
              >
                <span>进入想法孵化池 ({ideas.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              className={`mt-5 grid grid-cols-1 gap-4 ${
                latestIdeas.length > 1 ? 'lg:grid-cols-2' : ''
              }`}
            >
              {latestIdeas.map((idea) => (
                <div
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
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-black/[0.06] bg-white/90 p-5 transition-all hover:border-[#0071E3]/35 hover:shadow-apple-card-hover dark:border-white/[0.09] dark:bg-black/45 dark:hover:border-[#2997FF]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.09] dark:text-apple-darkInkSecondary">
                          {idea.categoryName}
                        </span>
                        <IdeaStatusBadge status={idea.status} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-700 dark:bg-purple-400/15 dark:text-purple-300">
                          <Sparkles className="h-3 w-3" />
                          与 {idea.discussedWith} 共创
                        </span>
                      </div>
                      <IdeaMaturityRing
                        maturity={idea.maturity}
                        status={idea.status}
                        size={44}
                      />
                    </div>

                    <h3 className="mt-3 text-lg font-semibold tracking-tight text-apple-ink transition-colors group-hover:text-apple-blue sm:text-xl dark:text-apple-darkInk dark:group-hover:text-apple-blueDark">
                      {idea.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-apple-inkSecondary sm:text-sm dark:text-apple-darkInkSecondary">
                      {idea.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-3.5 text-[11px] text-apple-inkTertiary dark:border-white/[0.07]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                        <MessageSquareText className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                        {idea.discussionRounds.length} 轮深度推演
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                        <Cpu className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400" />
                        {idea.proposedPlan.architectureModules.length} 大架构方向
                      </span>
                      <span className="hidden items-center gap-1 font-mono sm:inline-flex">
                        {idea.promotion.defaultVisibility === 'private' ? (
                          <Lock className="h-3 w-3 text-purple-500" />
                        ) : (
                          <Globe className="h-3 w-3 text-emerald-500" />
                        )}
                        预设仓库: {idea.promotion.targetRepoSlug}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full bg-apple-blue/10 px-3 py-1 text-[11px] font-semibold text-apple-blue transition-colors group-hover:bg-apple-blue group-hover:text-white dark:bg-apple-blueDark/15 dark:text-apple-blueDark dark:group-hover:bg-apple-blueDark dark:group-hover:text-black">
                      查看全屏推演专页
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
