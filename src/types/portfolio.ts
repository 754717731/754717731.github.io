/**
 * Canonical portfolio & project progress data schema.
 *
 * The downstream data integration task can directly populate `src/data/site_data.json`
 * conforming to `SiteData` without touching any UI component code.
 */

export type ProjectStatus =
  | 'active' // 进行中
  | 'milestone_done' // 阶段完成
  | 'paused' // 搁置
  | 'archived'; // 归档

export type ProjectStatusInput =
  | ProjectStatus
  | '进行中'
  | '阶段完成'
  | '搁置'
  | '归档';

export type AccentTone =
  | 'blue'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'purple'
  | 'slate';

export interface ProjectTimelineItem {
  /** ISO date or YYYY-MM string, e.g. "2026-11-18" or "2026-10" */
  date: string;
  /** Short milestone title */
  title: string;
  /** Optional milestone details */
  description?: string;
  /** Whether this milestone has been completed */
  completed?: boolean;
}

export interface ProjectMetric {
  /** Metric label, e.g. "测试通过率" or "推理延迟" */
  label: string;
  /** Primary displayed value, e.g. "98.4%" or "42 ms" */
  value: string;
  /** Optional sub-caption or trend note */
  detail?: string;
}

export interface ProjectItem {
  /** Unique slug identifier */
  id: string;
  /** Display project title */
  name: string;
  /** Concise one-line value proposition */
  tagline: string;
  /** Detailed overview shown inside the Apple Sheet drawer */
  summary: string;
  /** Primary domain category for filtering (e.g. "AI / Agent", "系统工具", "科研算法") */
  domain: string;
  /** Lifecycle status */
  status: ProjectStatusInput;
  /** Completion percentage between 0 and 100 */
  progress: number;
  /** Highlight in top Bento Grid flagship showcase */
  featured?: boolean;
  /** Optional Bento tile span hint: 'wide' (7-8 cols) | 'standard' (4-5 cols) */
  bentoSize?: 'wide' | 'standard';
  /** Subtle Apple-grade accent hue */
  accent?: AccentTone;
  /** Direct GitHub repository link */
  repoUrl?: string;
  /** Optional live preview / demo URL */
  demoUrl?: string;
  /** Optional documentation or paper link */
  docsUrl?: string;
  /** Technology stack tags */
  techStack: string[];
  /** Key quantitative or qualitative indicators */
  metrics: ProjectMetric[];
  /** Chronological milestones */
  timeline: ProjectTimelineItem[];
  /** Current blockers or known risks (empty array if none) */
  blockers: string[];
  /** Planned next steps */
  nextSteps: string[];
  /** Last updated date (YYYY-MM-DD) */
  updatedAt: string;
  /** Optional start date (YYYY-MM-DD or YYYY-MM) */
  startedAt?: string;
  /** Optional numeric priority (higher sorts first by default) */
  priority?: number;
}

export interface SocialLink {
  label: string;
  url: string;
  kind: 'github' | 'email' | 'blog' | 'x' | 'scholar' | 'website';
}

export interface ProfileInfo {
  name: string;
  handle: string;
  role: string;
  headline: string;
  subheadline: string;
  location: string;
  availability: string;
  currentFocus: string;
  githubUrl: string;
  email?: string;
  focusAreas: string[];
  socials: SocialLink[];
}

export interface OssCredit {
  name: string;
  url: string;
  license: string;
  note: string;
}

export interface SiteData {
  schemaVersion: string;
  generatedAt: string;
  profile: ProfileInfo;
  projects: ProjectItem[];
  ossCredits?: OssCredit[];
}

export interface NormalizedProjectItem extends Omit<ProjectItem, 'status'> {
  status: ProjectStatus;
}

export interface NormalizedSiteData extends Omit<SiteData, 'projects'> {
  projects: NormalizedProjectItem[];
}
