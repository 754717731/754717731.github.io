import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Compass, Layers } from 'lucide-react';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';
import type {
  AccentTone,
  NormalizedProjectItem,
  ProfileInfo,
} from '../types/portfolio';

interface BentoShowcaseProps {
  profile: ProfileInfo;
  projects: NormalizedProjectItem[];
  onSelectProject: (project: NormalizedProjectItem) => void;
}

const ACCENT_GLOW: Record<AccentTone, string> = {
  blue: 'from-[#0071E3]/[0.11] via-sky-400/[0.04] to-transparent dark:from-[#2997FF]/[0.18]',
  indigo:
    'from-indigo-500/[0.11] via-blue-400/[0.04] to-transparent dark:from-indigo-400/[0.18]',
  emerald:
    'from-emerald-500/[0.11] via-teal-400/[0.04] to-transparent dark:from-emerald-400/[0.18]',
  amber:
    'from-amber-500/[0.11] via-orange-400/[0.04] to-transparent dark:from-amber-400/[0.18]',
  purple:
    'from-purple-500/[0.11] via-fuchsia-400/[0.04] to-transparent dark:from-purple-400/[0.18]',
  slate:
    'from-slate-500/[0.08] via-zinc-400/[0.03] to-transparent dark:from-slate-400/[0.14]',
};

export const BentoShowcase: React.FC<BentoShowcaseProps> = ({
  profile,
  projects,
  onSelectProject,
}) => {
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const displayFeatured =
    featured.length > 0 ? featured : projects.slice(0, 3);

  // Domain distribution summary for auxiliary Bento tile
  const domainCounts = projects.reduce<Record<string, number>>((acc, item) => {
    acc[item.domain] = (acc[item.domain] ?? 0) + 1;
    return acc;
  }, {});
  const domainEntries = Object.entries(domainCounts).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <section id="bento" className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-apple-inkTertiary">
              Bento Spotlight
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-apple-ink sm:text-3xl dark:text-apple-darkInk">
              旗舰项目聚焦
            </h2>
          </div>
          <p className="text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
            点击任意卡片展开进度时间轴、核心指标与下一步计划
          </p>
        </div>

        {/* Asymmetric Apple Bento Grid inspired by Ladvace/astro-bento-portfolio */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 lg:gap-5">
          {displayFeatured.map((project, index) => {
            const isHeroTile = index === 0 || project.bentoSize === 'wide';
            const colSpan =
              index === 0
                ? 'md:col-span-7 lg:col-span-8'
                : index === 1
                  ? 'md:col-span-5 lg:col-span-4'
                  : 'md:col-span-7 lg:col-span-7';
            const glow = ACCENT_GLOW[project.accent ?? 'blue'];

            return (
              <motion.button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`apple-card apple-card-interactive group relative flex flex-col justify-between overflow-hidden rounded-bento p-6 text-left sm:p-7 ${colSpan}`}
              >
                {/* Soft radial accent wash */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${glow} opacity-90`}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.08] dark:text-apple-darkInkSecondary">
                        {project.domain}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/[0.06] bg-white/80 text-apple-inkSecondary transition-all duration-200 group-hover:scale-105 group-hover:border-apple-blue/30 group-hover:text-apple-blue dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-apple-darkInkSecondary dark:group-hover:text-apple-blueDark">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <h3
                    className={`mt-5 font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk ${
                      isHeroTile ? 'text-2xl sm:text-[1.75rem]' : 'text-xl'
                    }`}
                  >
                    {project.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    {project.tagline}
                  </p>

                  {/* Core metrics preview */}
                  {project.metrics.length > 0 && (
                    <div
                      className={`mt-5 grid gap-2.5 ${
                        isHeroTile ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      {project.metrics.slice(0, isHeroTile ? 3 : 2).map((m) => (
                        <div
                          key={m.label}
                          className="rounded-2xl border border-black/[0.05] bg-apple-canvas/75 px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-black/35"
                        >
                          <p className="text-[11px] text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                            {m.label}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold tabular-nums text-apple-ink dark:text-apple-darkInk">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-6 space-y-3.5 pt-2">
                  <ProgressBar
                    progress={project.progress}
                    status={project.status}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-apple-inkSecondary dark:bg-white/[0.07] dark:text-apple-darkInkSecondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] tabular-nums text-apple-inkTertiary">
                      更新于 {project.updatedAt}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}

          {/* Auxiliary Bento Tile: Focus Areas & Domain Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="apple-card flex flex-col justify-between rounded-bento p-6 sm:p-7 md:col-span-5 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-apple-inkTertiary">
                  <Compass className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
                  领域分布
                </span>
                <Layers className="h-4 w-4 text-apple-inkTertiary" />
              </div>

              <h3 className="mt-3 text-xl font-semibold tracking-tight text-apple-ink dark:text-apple-darkInk">
                研究与工程版图
              </h3>

              <div className="mt-4 space-y-2.5">
                {domainEntries.map(([domain, count]) => {
                  const pct =
                    projects.length > 0
                      ? Math.round((count / projects.length) * 100)
                      : 0;
                  return (
                    <div key={domain}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-apple-ink dark:text-apple-darkInk">
                          {domain}
                        </span>
                        <span className="tabular-nums text-apple-inkTertiary">
                          {count} 项 ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1]">
                        <div
                          className="h-full rounded-full bg-apple-ink/80 dark:bg-white/80"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {profile.focusAreas.length > 0 && (
              <div className="mt-6 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <p className="mb-2 text-[11px] font-medium text-apple-inkTertiary">
                  长期关注方向
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-black/[0.07] bg-apple-canvas px-2.5 py-1 text-[11px] font-medium text-apple-inkSecondary dark:border-white/[0.08] dark:bg-black/40 dark:text-apple-darkInkSecondary"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
