import React, { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { BentoShowcase } from './components/BentoShowcase';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectMatrix } from './components/ProjectMatrix';
import { ProjectSheet } from './components/ProjectSheet';
import { useTheme } from './hooks/useTheme';
import { loadSiteData } from './lib/loadSiteData';
import type {
  NormalizedProjectItem,
  StatusFilterGroup,
} from './types/portfolio';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const siteData = useMemo(() => loadSiteData(), []);
  const [activeProject, setActiveProject] =
    useState<NormalizedProjectItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] =
    useState<StatusFilterGroup>('all');

  const pausedCount = useMemo(
    () => siteData.projects.filter((p) => p.status === 'paused').length,
    [siteData.projects]
  );

  const scrollToProjects = () => {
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
          pausedCount={pausedCount}
          onToggleTheme={toggleTheme}
          onJumpToPaused={() => handleQuickStatusFilter('paused')}
        />

        <main>
          <HeroSection
            profile={siteData.profile}
            categories={siteData.categories}
            projects={siteData.projects}
            generatedAt={siteData.generatedAt}
            onQuickFilter={handleQuickStatusFilter}
          />

          <BentoShowcase
            categories={siteData.categories}
            projects={siteData.projects}
            onSelectProject={setActiveProject}
            onSelectCategory={handleQuickCategoryFilter}
          />

          <ProjectMatrix
            categories={siteData.categories}
            projects={siteData.projects}
            selectedCategory={selectedCategory}
            selectedStatus={selectedStatus}
            onSelectCategory={setSelectedCategory}
            onSelectStatus={setSelectedStatus}
            onSelectProject={setActiveProject}
          />
        </main>

        <Footer
          profile={siteData.profile}
          generatedAt={siteData.generatedAt}
          projectCount={siteData.projects.length}
          ossCredits={siteData.ossCredits}
        />

        <ProjectSheet
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
