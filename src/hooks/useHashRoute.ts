import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'home'; section?: string }
  | { view: 'roadmap' }
  | { view: 'repos' }
  | { view: 'ideas' }
  | { view: 'idea'; ideaId: string }
  | { view: 'project'; projectId: string };

export function parseHashRoute(hash: string): AppRoute {
  const raw = (hash || '').trim();
  if (!raw || raw === '#' || raw === '#/') {
    return { view: 'home' };
  }

  if (raw.startsWith('#/')) {
    const path = raw.slice(2).replace(/\/+$/, '');
    if (!path) return { view: 'home' };
    if (path === 'roadmap') return { view: 'roadmap' };
    if (path === 'repos') return { view: 'repos' };
    if (path === 'ideas') return { view: 'ideas' };
    if (path.startsWith('idea/')) {
      const id = decodeURIComponent(path.slice('idea/'.length).split('?')[0]);
      if (id) return { view: 'idea', ideaId: id };
    }
    if (path.startsWith('project/')) {
      const id = decodeURIComponent(path.slice('project/'.length).split('?')[0]);
      if (id) return { view: 'project', projectId: id };
    }
    return { view: 'home' };
  }

  // Legacy in-page anchors (#overview, #bento, #projects) map cleanly to home
  const anchor = raw.replace(/^#/, '');
  if (anchor === 'overview' || anchor === 'bento' || anchor === 'projects') {
    return { view: 'home', section: anchor };
  }

  return { view: 'home' };
}

export function buildProjectHash(projectId: string): string {
  return `#/project/${encodeURIComponent(projectId)}`;
}

export function buildIdeaHash(ideaId: string): string {
  return `#/idea/${encodeURIComponent(ideaId)}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '')
  );

  useEffect(() => {
    const sync = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Scroll to top when switching top-level views or opening another project/idea dossier
  const routeKey =
    route.view === 'project'
      ? `project:${route.projectId}`
      : route.view === 'idea'
        ? `idea:${route.ideaId}`
        : route.view;

  useEffect(() => {
    if (route.view === 'home' && route.section) {
      const targetId = route.section;
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [routeKey, route.view === 'home' ? route.section : undefined]);

  const navigate = useCallback((nextHash: string) => {
    const normalized = nextHash.startsWith('#') ? nextHash : `#${nextHash}`;
    if (window.location.hash === normalized) {
      // Force re-sync when clicking the current route (e.g. scroll top)
      const parsed = parseHashRoute(normalized);
      setRoute(parsed);
      if (parsed.view === 'home' && parsed.section) {
        const el = document.getElementById(parsed.section);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    window.location.hash = normalized;
  }, []);

  const navigateToHome = useCallback(
    (section?: string) => {
      if (section) {
        navigate(`#${section}`);
      } else {
        navigate('#/');
      }
    },
    [navigate]
  );

  const navigateToRoadmap = useCallback(() => navigate('#/roadmap'), [navigate]);
  const navigateToRepos = useCallback(() => navigate('#/repos'), [navigate]);
  const navigateToIdeas = useCallback(() => navigate('#/ideas'), [navigate]);
  const navigateToIdea = useCallback(
    (ideaId: string) => navigate(buildIdeaHash(ideaId)),
    [navigate]
  );
  const navigateToProject = useCallback(
    (projectId: string) => navigate(buildProjectHash(projectId)),
    [navigate]
  );

  return {
    route,
    navigate,
    navigateToHome,
    navigateToRoadmap,
    navigateToRepos,
    navigateToIdeas,
    navigateToIdea,
    navigateToProject,
  };
}
