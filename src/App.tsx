import { useState } from 'react';
import { SidebarNav } from './components/SidebarNav';
import { HomePage } from './pages/HomePage';
import { MembersPage } from './pages/MembersPage';
import { JournalPage } from './pages/JournalPage';
import { SettingsPage } from './pages/SettingsPage';
import { useVault } from './context/VaultContext';
import { useMemberStore } from './stores/MemberStore';
import { FolderOpen } from 'lucide-react';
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
  setCurrentMemberId: (id: string) => Promise<void>;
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
  const { vaultPath, setVaultPath } = useVault();
  const { currentMemberId, setCurrentMemberId } = useMemberStore();
  const [activePage, setActivePage] = useState<Page>('home');
  const [vaultInput, setVaultInput] = useState('');

  const selectVaultFolder = async () => {
    try {
      const api = (window as any).AmethystAPI;
      if (api && api.selectVaultFolder) {
        const path = await api.selectVaultFolder();
        if (path) {
          setVaultPath(path);
        }
      }
    } catch (err) {
      console.error('Failed to select vault folder:', err);
    }
  };

const openVault = () => {
    if (vaultInput.trim()) {
      setVaultPath(vaultInput.trim());
    }
  };

  return (
    <div className="flex min-h-screen bg-base text-text">
      <Nightscape />

      {/* Sidebar */}
      <SidebarNav
        currentMemberId={currentMemberId}
        setCurrentMemberId={setCurrentMemberId}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto">
        {!vaultPath ? (
          <div className="flex min-h-screen items-center justify-center p-6">
            <div className="card max-w-sm w-full p-8 text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-accent-deep/50 border border-accent-bright/40 shadow-glow flex items-center justify-center mb-5">
                <FolderOpen className="w-7 h-7 text-accent-bright" />
              </div>
              <h2 className="text-xl font-display font-semibold text-text mb-2">
                Choose your vault folder
              </h2>
              <p className="text-sm text-text-muted mb-5 leading-relaxed">
                Amethyst stores journal entries and member profiles as plain files in
                a folder you own. Pick a folder to get started.
              </p>
              <input
                type="text"
                value={vaultInput}
                onChange={(e) => setVaultInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && openVault()}
                placeholder="Path, e.g. ~/Documents/Amethyst"
                autoFocus
                className="field w-full mb-4"
              />
              <button
                onClick={selectVaultFolder}
                className="btn-primary w-full mb-2"
              >
                Open vault
              </button>
              <button
                onClick={openVault}
                className="btn-ghost w-full"
              >
                Enter path manually
              </button>
            </div>
          </div>
        ) : (
          <>
            {activePage === 'home' && <HomePage setActivePage={setActivePage} />}
            {activePage === 'journal' && <JournalPage setActivePage={setActivePage} />}
            {activePage === 'members' && <MembersPage />}
            {activePage === 'settings' && (
              <SettingsPage
                vaultPath={vaultPath ?? ''}
                onCloseVault={() => setVaultPath(undefined as any)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
