import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { BentoShowcase } from './components/BentoShowcase';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IdeaDetailPage } from './components/IdeaDetailPage';
import { IdeaHomeSpotlight } from './components/IdeaHomeSpotlight';
import { IdeasPage } from './components/IdeasPage';
import { Navbar } from './components/Navbar';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { ProjectMatrix } from './components/ProjectMatrix';
import { ProjectSheet } from './components/ProjectSheet';
import { ReposPage } from './components/ReposPage';
import { RoadmapPage } from './components/RoadmapPage';
import { SpotlightSearch } from './components/SpotlightSearch';
import { useHashRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { loadSiteData } from './lib/loadSiteData';
import type {
  NormalizedProjectItem,
  StatusFilterGroup,
} from './types/portfolio';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const siteData = useMemo(() => loadSiteData(), []);
  const {
    route,
    navigateToHome,
    navigateToRoadmap,
    navigateToRepos,
    navigateToProject,
    navigateToIdeas,
    navigateToIdea,
  } = useHashRoute();

  const [quickPreviewProject, setQuickPreviewProject] =
    useState<NormalizedProjectItem | null>(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilterGroup>('all');

  // Global Cmd+K / Ctrl+K Spotlight shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pausedCount = useMemo(
    () => siteData.projects.filter((p) => p.status === 'paused').length,
    [siteData.projects]
  );

  const repoCount = useMemo(
    () => siteData.projects.filter((p) => Boolean(p.repoUrl)).length,
    [siteData.projects]
  );

  const activeDetailProject = useMemo(() => {
    if (route.view !== 'project') return null;
    return siteData.projects.find((p) => p.id === route.projectId) ?? null;
  }, [route, siteData.projects]);

  const activeDetailIdea = useMemo(() => {
    if (route.view !== 'idea') return null;
    return siteData.ideas.find((item) => item.id === route.ideaId) ?? null;
  }, [route, siteData.ideas]);

  const scrollToProjects = () => {
    if (route.view !== 'home') {
      navigateToHome('projects');
      return;
    }
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickStatusFilter = (status: StatusFilterGroup) => {
    setSelectedCategory('all');
    setSelectedStatus(status);
    scrollToProjects();
  };

  const handleQuickCategoryFilter = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedStatus('all');
    scrollToProjects();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-apple-canvas text-apple-ink transition-colors duration-300 dark:bg-apple-darkCanvas dark:text-apple-darkInk">
        <Navbar
          profile={siteData.profile}
          theme={theme}
          route={route}
          pausedCount={pausedCount}
          repoCount={repoCount}
          totalProjects={siteData.projects.length}
          ideasCount={siteData.ideas.length}
          onToggleTheme={toggleTheme}
          onNavigateHome={() => navigateToHome()}
          onNavigateRoadmap={navigateToRoadmap}
          onNavigateRepos={navigateToRepos}
          onNavigateIdeas={navigateToIdeas}
          onOpenSpotlight={() => setSpotlightOpen(true)}
        />

        <main>
          {route.view === 'home' && (
            <>
              <HeroSection
                profile={siteData.profile}
                categories={siteData.categories}
                projects={siteData.projects}
                generatedAt={siteData.generatedAt}
                onQuickFilter={handleQuickStatusFilter}
                onNavigateRoadmap={navigateToRoadmap}
                onNavigateRepos={navigateToRepos}
                onOpenSpotlight={() => setSpotlightOpen(true)}
              />

              <IdeaHomeSpotlight
                ideas={siteData.ideas}
                onNavigateIdeas={navigateToIdeas}
                onSelectIdea={navigateToIdea}
              />

              <BentoShowcase
                categories={siteData.categories}
                projects={siteData.projects}
                onOpenDetailPage={navigateToProject}
                onQuickPreview={setQuickPreviewProject}
                onSelectCategory={handleQuickCategoryFilter}
              />

              <ProjectMatrix
                categories={siteData.categories}
                projects={siteData.projects}
                selectedCategory={selectedCategory}
                selectedStatus={selectedStatus}
                onSelectCategory={setSelectedCategory}
                onSelectStatus={setSelectedStatus}
                onOpenDetailPage={navigateToProject}
                onQuickPreview={setQuickPreviewProject}
                onNavigateRoadmap={navigateToRoadmap}
              />
            </>
          )}

          {route.view === 'ideas' && (
            <IdeasPage
              categories={siteData.categories}
              ideas={siteData.ideas}
              updatedAt={siteData.ideasUpdatedAt}
              onSelectIdea={navigateToIdea}
              onSelectProject={navigateToProject}
            />
          )}

          {route.view === 'idea' &&
            (activeDetailIdea ? (
              <IdeaDetailPage
                idea={activeDetailIdea}
                allIdeas={siteData.ideas}
                onBackToIdeas={navigateToIdeas}
                onSelectIdea={navigateToIdea}
                onSelectProject={navigateToProject}
              />
            ) : (
              <section className="mx-auto max-w-2xl px-4 py-24 text-center">
                <div className="apple-card rounded-bento p-8">
                  <p className="font-mono text-xs uppercase tracking-widest text-apple-inkTertiary">
                    404 · Idea Not Found
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold text-apple-ink dark:text-apple-darkInk">
                    未找到孵化想法「{route.ideaId}」
                  </h1>
                  <p className="mt-2 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    该想法标识可能已更名或尚未同步至想法孵化池，请返回孵化池总览或按 ⌘K 检索。
                  </p>
                  <button
                    type="button"
                    onClick={navigateToIdeas}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-apple-blue px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    返回想法孵化池
                  </button>
                </div>
              </section>
            ))}

          {route.view === 'roadmap' && (
            <RoadmapPage
              categories={siteData.categories}
              projects={siteData.projects}
              onSelectProject={navigateToProject}
            />
          )}

          {route.view === 'repos' && (
            <ReposPage
              profile={siteData.profile}
              categories={siteData.categories}
              projects={siteData.projects}
              onSelectProject={navigateToProject}
            />
          )}

          {route.view === 'project' &&
            (activeDetailProject ? (
              <ProjectDetailPage
                project={activeDetailProject}
                allProjects={siteData.projects}
                onBackHome={() => navigateToHome()}
                onSelectProject={navigateToProject}
                onNavigateRoadmap={navigateToRoadmap}
                onSelectIdea={navigateToIdea}
              />
            ) : (
              <section className="mx-auto max-w-2xl px-4 py-24 text-center">
                <div className="apple-card rounded-bento p-8">
                  <p className="font-mono text-xs uppercase tracking-widest text-apple-inkTertiary">
                    404 · Project Not Found
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold text-apple-ink dark:text-apple-darkInk">
                    未找到项目「{route.projectId}」
                  </h1>
                  <p className="mt-2 text-sm text-apple-inkSecondary dark:text-apple-darkInkSecondary">
                    该项目标识可能已更名或尚未同步至站点数据，请返回项目总览或按 ⌘K 检索。
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateToHome()}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-apple-blue px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ED] dark:bg-apple-blueDark dark:text-black"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    返回项目总览
                  </button>
                </div>
              </section>
            ))}
        </main>

        <Footer
          profile={siteData.profile}
          generatedAt={siteData.generatedAt}
          projectCount={siteData.projects.length}
          ossCredits={siteData.ossCredits}
        />

        <ProjectSheet
          project={quickPreviewProject}
          onClose={() => setQuickPreviewProject(null)}
          onOpenDetailPage={navigateToProject}
        />

        <SpotlightSearch
          open={spotlightOpen}
          projects={siteData.projects}
          ideas={siteData.ideas}
          onClose={() => setSpotlightOpen(false)}
          onSelectProject={navigateToProject}
          onSelectIdea={navigateToIdea}
          onNavigateRoadmap={navigateToRoadmap}
          onNavigateRepos={navigateToRepos}
          onNavigateIdeas={navigateToIdeas}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
