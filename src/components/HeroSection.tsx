import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Github, MapPin, Sparkles } from 'lucide-react';
import type { NormalizedProjectItem, ProfileInfo } from '../types/portfolio';

interface HeroSectionProps {
  profile: ProfileInfo;
  projects: NormalizedProjectItem[];
  generatedAt: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  projects,
  generatedAt,
}) => {
  const totalCount = projects.length;
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const doneCount = projects.filter(
    (p) => p.status === 'milestone_done'
  ).length;
  const avgProgress =
    totalCount > 0
      ? Math.round(
          projects.reduce((acc, p) => acc + p.progress, 0) / totalCount
        )
      : 0;

  const stats = [
    { label: '在册项目', value: `${totalCount}` },
    { label: '进行中', value: `${activeCount}` },
    { label: '阶段完成', value: `${doneCount}` },
    { label: '综合进度', value: `${avgProgress}%` },
  ];

  return (
    <section
      id="overview"
      className="relative overflow-hidden pb-12 pt-14 sm:pb-16 sm:pt-20 lg:pt-24"
    >
      {/* Subtle Apple ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-b from-[#0071E3]/[0.09] via-indigo-400/[0.04] to-transparent blur-3xl dark:from-[#2997FF]/[0.14] dark:via-indigo-500/[0.06]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          {/* Status Pill */}
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white/90 px-3.5 py-1 text-xs font-medium text-apple-ink shadow-sm dark:border-white/[0.1] dark:bg-apple-darkSurface dark:text-apple-darkInk">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {profile.availability}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
            <span className="text-xs text-apple-inkTertiary">
              · 数据更新 {generatedAt}
            </span>
          </div>

          {/* Role Kicker */}
          <p className="mb-3 text-sm font-semibold tracking-tight text-apple-blue dark:text-apple-blueDark">
            {profile.role}
          </p>

          {/* Manifesto Headline */}
          <h1 className="text-4xl font-semibold tracking-tight text-apple-ink sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-apple-darkInk">
            {profile.headline}
          </h1>

          {/* Subheadline */}
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-apple-inkSecondary sm:text-lg dark:text-apple-darkInkSecondary">
            {profile.subheadline}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-apple-blue px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#0077ED] active:scale-[0.98] dark:bg-apple-blueDark dark:text-black dark:hover:bg-[#47A6FF]"
            >
              浏览全部项目
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.1] bg-white px-5 py-2.5 text-sm font-medium text-apple-ink transition-all hover:bg-black/[0.03] active:scale-[0.98] dark:border-white/[0.14] dark:bg-apple-darkSurface dark:text-apple-darkInk dark:hover:bg-apple-darkElevated"
            >
              <Github className="h-4 w-4" />
              GitHub 主页
            </a>
          </div>
        </motion.div>

        {/* Compact Apple Key Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="apple-card rounded-2xl px-5 py-4"
            >
              <p className="text-xs font-medium text-apple-inkTertiary dark:text-apple-darkInkSecondary">
                {stat.label}
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-apple-ink sm:text-3xl dark:text-apple-darkInk">
                {stat.value}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Current Focus Ribbon */}
        {profile.currentFocus && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 flex flex-wrap items-center gap-2 text-xs text-apple-inkSecondary dark:text-apple-darkInkSecondary"
          >
            <Sparkles className="h-3.5 w-3.5 text-apple-blue dark:text-apple-blueDark" />
            <span className="font-medium text-apple-ink dark:text-apple-darkInk">
              当前聚焦：
            </span>
            <span>{profile.currentFocus}</span>
          </motion.div>
        )}
      </div>
    </section>
  );
};
