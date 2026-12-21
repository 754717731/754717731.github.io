/**
 * Canonical portfolio & project progress data schema.
 * Drives the Apple Bento personal homepage & full project progress matrix
 * directly from `src/data/site_data.json`.
 */

export type ProjectStatus =
  | 'active' // 进行中
  | 'milestone' // 阶段里程碑
  | 'completed' // 已完成
  | 'paused' // 搁置待拾起
  | 'archived'; // 历史归档

export type StatusFilterGroup =
  | 'all'
  | 'active'
  | 'paused'
  | 'done' // milestone + completed
  | 'archived';

export type ProjectStatusInput =
  | ProjectStatus
  | 'milestone_done'
  | '进行中'
  | '阶段里程碑'
  | '阶段完成'
  | '已完成'
  | '暂停推进'
  | '搁置'
  | '搁置待拾起'
  | '归档'
  | '已归档'
  | '历史归档';

export type AccentTone =
  | 'blue'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'purple'
  | 'slate';

export interface CategoryInfo {
  id: string;
  name: string;
  nameEn: string;
  description: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  detail?: string;
}

export interface ProjectMilestone {
  title: string;
  done: boolean;
  current?: boolean;
  date?: string;
  description?: string;
}

export interface HeroMetricBadge {
  value: string;
  label: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  category: string;
  status: ProjectStatusInput;
  statusText?: string;
  progress: number;
  updatedAt: string;
  featured?: boolean;
  accent?: AccentTone;
  priority?: number;
  heroMetric?: HeroMetricBadge;
  summary: string;
  highlights: string[];
  metrics: ProjectMetric[];
  techStack: string[];
  milestones: ProjectMilestone[];
  nextStepOrBlocker: string;
  repoUrl: string | null;
  repoVisibility: 'public' | 'local-ready' | 'private';
  suggestedRepoUrl: string | null;
  demoUrl?: string | null;
  docsUrl?: string | null;
}

export interface SocialLink {
  label: string;
  url: string;
  kind: 'github' | 'email' | 'blog' | 'x' | 'scholar' | 'website';
}

export interface ProfileInfo {
  handle: string;
  displayName: string;
  title: string;
  headline: string;
  subheadline: string;
  affiliation: string;
  location: string;
  availability: string;
  currentFocus: string;
  githubUrl: string;
  tags: string[];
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
  categories: CategoryInfo[];
  projects: ProjectItem[];
  ossCredits?: OssCredit[];
}

export interface NormalizedProjectItem extends Omit<ProjectItem, 'status'> {
  status: ProjectStatus;
  categoryName: string;
  categoryNameEn: string;
  completedMilestones: number;
  totalMilestones: number;
  currentMilestoneTitle: string | null;
}

export interface NormalizedSiteData extends Omit<SiteData, 'projects'> {
  projects: NormalizedProjectItem[];
}
