import { useState, useEffect, Suspense, lazy } from 'react';
import { SidebarNav } from './components/SidebarNav';
import { useVault } from './context/VaultContext';
import { useMemberStore } from './stores/MemberStore';
import { OnboardingPage } from './pages/OnboardingPage';
import type { Page } from './types';

import type { Member, JournalEntry } from './types';

// AmethystAPI is exposed by the preload script for secure IPC communication
interface AmethystAPI {
  // Vault path management
  selectVaultFolder: () => Promise<string | undefined>;
  getSavedVaultPath: () => Promise<string | undefined>;
  saveVaultPath: (path: string) => Promise<void>;

  // Vault data operations
  loadSystemMetadata: () => Promise<{ memberCount: number; totalEntries: number; lastModified: string }>;
  saveSystemMetadata: (data: { memberCount: number; totalEntries: number; lastModified: string }) => Promise<void>;
  ensureVaultStructure: () => Promise<void>;
  readMember: (id: string) => Promise<Member | null>;
  writeMember: (member: Member) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  listMembers: () => Promise<string[]>;
  readEntry: (id: string) => Promise<JournalEntry | null>;
  writeEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  listEntries: () => Promise<JournalEntry[]>;
  getNextEntryId: () => Promise<string>;
  getNextMemberId: () => Promise<string>;

  // System info
  getCurrentMemberId: () => Promise<string | undefined>;
  setCurrentMemberId: (id: string | undefined) => Promise<void>;
}

declare global {
  interface Window {
    AmethystAPI: AmethystAPI;
  }
}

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
  const { vaultPath, setVaultPath, loading } = useVault();
  const { currentMemberId, setCurrentMemberId } = useMemberStore();
  const [activePage, setActivePage] = useState<Page>('home');
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>('system');

  // Apply theme to root element
  useEffect(() => {
    const html = document.documentElement;
    switch (theme) {
      case 'dark':
        html.classList.remove('light-mode');
        html.classList.add('dark-mode');
        break;
      case 'light':
        html.classList.remove('dark-mode');
        html.classList.add('light-mode');
        break;
      case 'system':
        // Remove both classes to let OS preference take over
        html.classList.remove('dark-mode');
        html.classList.remove('light-mode');
        break;
    }
  }, [theme]);

  const selectVaultFolder = async () => {
    try {
      const api = (window as any).AmethystAPI;
      if (api && api.selectVaultFolder) {
        const path = await api.selectVaultFolder();
        console.log('API returned path:', path);
        if (path) {
          setVaultPath(path);
          console.log('Set vault path to:', path);
        } else {
          console.log('Path was undefined/canceled');
        }
      } else {
        console.error('AmethystAPI or selectVaultFolder not available');
        // Fallback: try direct IPC if API not available
        try {
          const { contextBridge } = (window as any).require('electron');
          if (contextBridge && contextBridge.exposeInMainWorld) {
            console.log('contextBridge available but AmethystAPI not exposed');
          }
        } catch (e) {
          console.log('No contextBridge fallback available');
        }
      }
    } catch (err) {
      console.error('Failed to select vault folder:', err);
    }
  };

  const HomePageLazy = lazy(() => import('./pages/HomePage'));
  const MembersPageLazy = lazy(() => import('./pages/MembersPage'));
  const JournalPageLazy = lazy(() => import('./pages/JournalPage'));
  const SettingsPageLazy = lazy(() => import('./pages/SettingsPage'));

  return (
    <div className="flex min-h-screen bg-base text-text">
      <Nightscape />

      {/* Onboarding page when no vault is selected and not loading */}
      {!vaultPath ? (
        <OnboardingPage onVaultSelected={selectVaultFolder} />
      ) : (
        <>
          {/* Sidebar */}
          <SidebarNav
            currentMemberId={currentMemberId}
            setCurrentMemberId={setCurrentMemberId}
            activePage={activePage}
            setActivePage={setActivePage}
          />

          {/* Main content area */}
          <main className="flex-1 overflow-y-auto">
            <Suspense fallback={<div className="p-6">Loading...</div>}>
              {activePage === 'home' && <HomePageLazy setActivePage={setActivePage} />}
              {activePage === 'journal' && <JournalPageLazy setActivePage={setActivePage} />}
              {activePage === 'members' && <MembersPageLazy />}
              {activePage === 'settings' && (
                <SettingsPageLazy
                  vaultPath={vaultPath ?? ''}
                  onCloseVault={() => setVaultPath(undefined as any)}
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
