/**
 * Canonical portfolio, deep dossier, idea incubation vault & project progress data schema.
 * Drives the Apple-inspired multi-view portfolio, full-screen project dossiers
 * (`#/project/:id`), idea incubation vault (`#/ideas` & `#/idea/:id`),
 * roadmap/restart workbench (`#/roadmap`), and GitHub repos hub (`#/repos`).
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

export type RepoVisibility = 'public' | 'local-ready' | 'private';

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

export interface SecondaryRepoLink {
  label: string;
  url: string;
  visibility?: 'public' | 'private';
}

export type SecondaryRepoInput =
  | string
  | {
      label?: string;
      name?: string;
      url: string;
      visibility?: 'public' | 'private';
    };

/* -------------------------------------------------------------------------- */
/*  Deep Project Dossier Schema (Raw & Normalized)                            */
/* -------------------------------------------------------------------------- */

export interface PainPointItem {
  title: string;
  description: string;
}

export interface ArchitecturePipelineStep {
  step: string;
  title: string;
  subtitle?: string;
  description: string;
  io?: string;
}

export interface ArchitectureCoreModule {
  name: string;
  role: string;
  details: string;
  path?: string;
}

export interface QuantitativeTable {
  caption?: string;
  headers: string[];
  rows: string[][];
  highlightRows?: number[];
}

export interface KeyFindingItem {
  title: string;
  metric?: string;
  description: string;
}

export interface CodebaseNode {
  path: string;
  type: 'dir' | 'file';
  role?: string;
  description: string;
}

export interface ChronologicalLogEntry {
  period: string;
  title: string;
  status: 'done' | 'current' | 'todo';
  summary: string;
  deliverables: string[];
}

export interface EntryFileGuide {
  path: string;
  reason: string;
}

export interface QuickRunCommand {
  label: string;
  command: string;
  description?: string;
}

export interface ActionChecklistItem {
  task: string;
  done?: boolean;
  priority?: 'P0' | 'P1' | 'P2' | string;
}

export interface ActionPlaybook {
  currentStateDiagnosis: string;
  entryFilesToReadFirst: EntryFileGuide[];
  quickRunCommands: QuickRunCommand[];
  nextActionChecklist: ActionChecklistItem[];
}

/**
 * Flexible raw input accepted from `src/data/deep_dossiers.json` or inline `project.deepDossier`.
 * Normalized into `NormalizedDeepDossier` by `loadSiteData.ts`.
 */
export interface RawDeepDossier {
  id?: string;
  projectId?: string;
  executiveSummary?: string;
  problemAndMotivation?: {
    background?: string;
    motivation?: string;
    corePainPoints?: Array<string | { title?: string; description?: string; detail?: string }>;
    ourApproach?:
      | string
      | string[]
      | {
          title?: string;
          summary?: string;
          description?: string;
          pillars?: string[];
        };
  };
  problemBackground?: string;
  background?: string;
  motivation?: string;
  corePainPoints?: Array<string | { title?: string; description?: string; detail?: string }>;
  ourApproach?:
    | string
    | string[]
    | {
        title?: string;
        summary?: string;
        description?: string;
        pillars?: string[];
      };
  architecture?: {
    overview?: string;
    summary?: string;
    pipelineSteps?: Array<
      | string
      | {
          step?: string | number;
          index?: string | number;
          title?: string;
          name?: string;
          subtitle?: string;
          description?: string;
          detail?: string;
          io?: string;
          input?: string;
          output?: string;
        }
    >;
    coreModules?: Array<{
      name?: string;
      title?: string;
      role?: string;
      responsibility?: string;
      details?: string;
      techDetail?: string;
      description?: string;
      mathOrImpl?: string;
      implementation?: string;
      path?: string;
    }>;
  };
  quantitativeResults?: {
    sectionTitle?: string;
    summary?: string;
    table?: {
      caption?: string;
      title?: string;
      headers?: string[];
      columns?: string[];
      rows?: Array<Array<string | number> | Record<string, string | number>>;
      highlightRowIndex?: number;
      highlightRows?: number[];
    };
    keyFindings?: Array<
      | string
      | {
          title?: string;
          metric?: string;
          value?: string;
          description?: string;
          detail?: string;
        }
    >;
  };
  codebaseMap?: Array<{
    path: string;
    type?: 'dir' | 'file' | 'directory' | 'folder';
    kind?: 'dir' | 'file' | 'directory' | 'folder';
    role?: string;
    description?: string;
    summary?: string;
  }>;
  chronologicalLog?: Array<{
    date?: string;
    period?: string;
    phase?: string;
    title?: string;
    status?: string;
    summary?: string;
    description?: string;
    deliverables?: string[];
  }>;
  // Playbook can live either nested or at top-level of a dossier
  actionPlaybook?: RawPlaybookInput;
  restartPlaybook?: RawPlaybookInput;
  restartAndNextPlaybook?: RawPlaybookInput;
  playbook?: RawPlaybookInput;
  currentStateDiagnosis?: string;
  entryFilesToReadFirst?: Array<string | { path: string; reason?: string; note?: string }>;
  quickRunCommands?: Array<
    string | { label?: string; title?: string; command: string; description?: string }
  >;
  nextActionChecklist?: Array<
    string | { task?: string; title?: string; text?: string; done?: boolean; priority?: string }
  >;
}

export interface RawPlaybookInput {
  currentStateDiagnosis?: string;
  entryFilesToReadFirst?: Array<string | { path: string; reason?: string; note?: string }>;
  quickRunCommands?: Array<
    string | { label?: string; title?: string; command: string; description?: string }
  >;
  nextActionChecklist?: Array<
    string | { task?: string; title?: string; text?: string; done?: boolean; priority?: string }
  >;
}

export interface NormalizedDeepDossier {
  executiveSummary: string;
  problemBackground: string;
  corePainPoints: PainPointItem[];
  ourApproach: {
    title?: string;
    summary: string;
    pillars: string[];
  };
  architecture: {
    overview: string;
    pipelineSteps: ArchitecturePipelineStep[];
    coreModules: ArchitectureCoreModule[];
  };
  quantitativeResults: {
    summary: string;
    table: QuantitativeTable | null;
    keyFindings: KeyFindingItem[];
  };
  codebaseMap: CodebaseNode[];
  chronologicalLog: ChronologicalLogEntry[];
  actionPlaybook: ActionPlaybook;
  isSynthesized: boolean;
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
  repoVisibility: RepoVisibility;
  suggestedRepoUrl: string | null;
  secondaryRepoUrls?: SecondaryRepoInput[];
  demoUrl?: string | null;
  docsUrl?: string | null;
  originIdeaId?: string;
  deepDossier?: RawDeepDossier;
}

/* -------------------------------------------------------------------------- */
/*  Idea Incubation Vault Schema (`src/data/ideas_data.json`)                 */
/* -------------------------------------------------------------------------- */

export type IdeaCategory =
  | 'ai-research'
  | 'vision-remote-sensing'
  | 'agent-infra'
  | 'fullstack-hardware';

export type IdeaStatus =
  | 'spark' // 灵感初现
  | 'exploring' // 深化推演中
  | 'ready' // 方案成熟待立项
  | 'promoted' // 已立项转为正式项目
  | 'shelved'; // 暂缓归档

export type IdeaStatusFilter = 'all' | IdeaStatus;

export interface IdeaDiscussionRound {
  round: number;
  date: string;
  topic: string;
  keyConclusions: string[];
  openQuestions: string[];
}

export interface IdeaArchitectureModule {
  name: string;
  role: string;
  keyMechanism: string;
}

export interface IdeaProposedPlan {
  architectureModules: IdeaArchitectureModule[];
  mvpFirstSteps: string[];
  targetVenuesOrDeliverables?: string[];
}

export interface IdeaFeasibility {
  scoreOrLevel: string;
  hardChallenges: string[];
  computeAndHardwareNeeds: string;
}

export interface IdeaPromotionContract {
  targetProjectId: string;
  targetWorkspaceDir: string;
  targetRepoSlug: string;
  defaultVisibility: 'private' | 'public';
  initialMilestone: string;
  promotedProjectId: string | null;
}

export interface IdeaItem {
  id: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  summary: string;
  category: IdeaCategory;
  tags: string[];
  status: IdeaStatus;
  maturity: number;
  discussedWith: string;
  createdAt: string;
  updatedAt: string;
  sparkOrigin: string;
  coreHypothesis: string;
  painPoints: string[];
  discussionRounds: IdeaDiscussionRound[];
  proposedPlan: IdeaProposedPlan;
  feasibility: IdeaFeasibility;
  promotion: IdeaPromotionContract;
}

export interface IdeasDataDocument {
  schemaVersion: string;
  updatedAt: string;
  ideas: IdeaItem[];
}

export interface NormalizedIdeaItem extends IdeaItem {
  categoryName: string;
  categoryNameEn: string;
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
  snapshotDate?: string;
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

export interface NormalizedProjectItem
  extends Omit<ProjectItem, 'status' | 'secondaryRepoUrls' | 'deepDossier'> {
  status: ProjectStatus;
  categoryName: string;
  categoryNameEn: string;
  completedMilestones: number;
  totalMilestones: number;
  currentMilestoneTitle: string | null;
  secondaryRepoUrls: SecondaryRepoLink[];
  deepDossier: NormalizedDeepDossier;
}

export interface NormalizedSiteData extends Omit<SiteData, 'projects'> {
  projects: NormalizedProjectItem[];
  ideas: NormalizedIdeaItem[];
  ideasUpdatedAt: string;
  dossierCoverageCount: number;
}
