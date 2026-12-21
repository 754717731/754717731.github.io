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
import type { NormalizedProjectItem } from './types/portfolio';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const siteData = useMemo(() => loadSiteData(), []);
  const [activeProject, setActiveProject] =
    useState<NormalizedProjectItem | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-apple-canvas text-apple-ink transition-colors duration-300 dark:bg-apple-darkCanvas dark:text-apple-darkInk">
        <Navbar
          profile={siteData.profile}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main>
          <HeroSection
            profile={siteData.profile}
            projects={siteData.projects}
            generatedAt={siteData.generatedAt}
          />

          <BentoShowcase
            profile={siteData.profile}
            projects={siteData.projects}
            onSelectProject={setActiveProject}
          />

          <ProjectMatrix
            projects={siteData.projects}
            onSelectProject={setActiveProject}
          />
        </main>

        <Footer
          profile={siteData.profile}
          generatedAt={siteData.generatedAt}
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
