import { useState, useEffect, Suspense, lazy } from 'react';
import { SidebarNav } from './components/SidebarNav';
import { useVault } from './context/VaultContext';
import { OnboardingPage } from './pages/OnboardingPage';
import type { Page } from './types';

// Defined at module scope so each page keeps its state across App re-renders.
// (Previously these were created inside App, which remounted the page on every render.)
const HomePage = lazy(() => import('./pages/HomePage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const MembersPage = lazy(() => import('./pages/MembersPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

type Theme = 'system' | 'dark' | 'light';

function Nightscape() {
  return (
    <div className="nightscape" aria-hidden="true">
      <div className="horizon-glow" />
      <div className="moon" />
      <div className="star-layer stars-far" />
      <div className="star-layer stars-near" />
      <svg className="mountains" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path
          d="M0 320 L0 210 L180 130 L340 190 L520 90 L700 180 L880 110 L1060 200 L1240 140 L1440 220 L1440 320 Z"
          fill="#241f3d"
        />
        <path
          d="M0 320 L0 260 L220 190 L400 250 L620 160 L840 250 L1040 190 L1260 260 L1440 210 L1440 320 Z"
          fill="#151228"
        />
      </svg>
    </div>
  );
}

export function App() {
  const { vaultPath, initializing, clearVault, currentMemberId, setCurrentMemberId } = useVault();
  const [activePage, setActivePage] = useState<Page>('home');
  const [theme, setTheme] = useState<Theme>('system');
  // Keeps onboarding on screen after a vault is picked so the intro steps can show.
  const [introOpen, setIntroOpen] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('dark-mode', 'light-mode');
    if (theme === 'dark') html.classList.add('dark-mode');
    if (theme === 'light') html.classList.add('light-mode');
  }, [theme]);

  if (initializing) {
    return (
      <div className="relative flex min-h-screen items-center justify-center text-text-muted">
        <Nightscape />
        <span className="text-sm">Loading…</span>
      </div>
    );
  }

  const showOnboarding = !vaultPath || introOpen;

  return (
    <div className="relative flex min-h-screen text-text">
      <Nightscape />

      {showOnboarding ? (
        <OnboardingPage
          onVaultPickStart={() => setIntroOpen(true)}
          onComplete={() => setIntroOpen(false)}
        />
      ) : (
        <>
          <SidebarNav
            currentMemberId={currentMemberId}
            setCurrentMemberId={setCurrentMemberId}
            activePage={activePage}
            setActivePage={setActivePage}
          />

          <main className="flex-1 overflow-y-auto">
            <Suspense fallback={<div className="p-6 text-text-muted">Loading…</div>}>
              {activePage === 'home' && <HomePage setActivePage={setActivePage} />}
              {activePage === 'journal' && <JournalPage />}
              {activePage === 'members' && <MembersPage />}
              {activePage === 'settings' && (
                <SettingsPage
                  vaultPath={vaultPath}
                  onCloseVault={clearVault}
                  theme={theme}
                  setTheme={setTheme}
                />
              )}
            </Suspense>
          </main>
        </>
      )}
    </div>
  );
}
