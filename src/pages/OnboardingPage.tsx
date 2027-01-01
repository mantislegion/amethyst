import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { FolderOpen, Moon, Sun, Shield, Copy, Check, LayoutDashboard, BookOpen, Users, Settings, Plus } from 'lucide-react';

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

function Tag({ text }: { text: string }) {
  return (
    <span
      className="pill"
      style={{ backgroundColor: 'var(--accent-deep)', color: 'var(--text)' }}
    >
      {text}
    </span>
  );
}

export function OnboardingPage({ onVaultSelected }: { onVaultSelected: () => void }) {
  const { vaultPath, setVaultPath, loading } = useVault();
  const [step, setStep] = useState<'welcome' | 'vault' | 'features' | 'ready'>('welcome');
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>('system');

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
        console.log('OnboardingAPI returned path:', path);
        if (path) {
          setVaultPath(path);
          setStep('features');
          console.log('Set vault path and proceeding to features step');
        } else {
          console.log('Path was undefined/canceled');
        }
      } else {
        console.error('AmethystAPI or selectVaultFolder not available in OnboardingPage');
        // Debug: check what's on window
        console.log('window keys:', Object.keys(window).filter(k => k.includes('Amethyst') || k.includes('electron')).join(', '));
      }
    } catch (err) {
      console.error('Failed to select vault folder:', err);
    }
  };

  const proceedToReady = () => {
    setStep('ready');
    onVaultSelected();
  };

  // Initialize vault structure on mount if we have a path
  useEffect(() => {
    if (vaultPath) {
      // Initialize vault structure
      const api = (window as any).AmethystAPI;
      if (api && api.ensureVaultStructure) {
        api.ensureVaultStructure().catch(() => {});
      }
    }
  }, [vaultPath]);

  return (
    <main className="flex-1 flex flex-col relative overflow-hidden">
      <Nightscape />
      <div className="flex-1 p-6 max-w-3xl mx-auto">
        {step === 'welcome' ? (
          <OnboardingWelcome onVaultSelected={selectVaultFolder} setStep={setStep} />
        ) : step === 'vault' ? (
          <OnboardingVault selectVaultFolder={selectVaultFolder} />
        ) : step === 'features' ? (
          <OnboardingFeatures onProceed={proceedToReady} />
        ) : (
          <div className="flex flex-col items-center pt-8">
            <div className="w-16 h-16 rounded-full bg-accent-deep/40 flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-accent-bright" />
            </div>
            <h2 className="text-3xl font-display font-bold text-text mb-2">All set!</h2>
            <p className="text-text-secondary mb-6">
              Amethyst is ready to use. Start by selecting a page from the sidebar, or create your first member or journal entry.
            </p>
            <button
              onClick={() => setStep('features')}
              className="btn-primary mt-4"
            >
              Get started
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function OnboardingWelcome({ onVaultSelected, setStep }: { onVaultSelected: () => void; setStep: (step: 'welcome' | 'vault' | 'features' | 'ready') => void }) {
  return (
    <section className="mt-8 max-w-2xl">
      <h2 className="text-4xl font-display font-bold text-text leading-[1.2] mb-3">
        Welcome to Amethyst
      </h2>
      <p className="text-xl text-text-muted mb-8 leading-relaxed">
        A local-first journal and member management system for plural systems.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-2xl">
        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <FolderOpen className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Your vault folder</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Store entries and members as plain files in a folder you own
              </p>
            </div>
          </div>
        </div>

        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <Moon className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Dark mode</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Easy on the eyes for nighttime journaling
              </p>
            </div>
          </div>
        </div>

        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Private & local</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Everything stays on your machine — no external calls, no tracking
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={() => setStep('vault')}
          className="btn-primary w-full"
        >
          Get started with a vault folder
        </button>
      </div>
    </section>
  );
}

function OnboardingVault({ selectVaultFolder }: { selectVaultFolder: () => void }) {
  return (
    <section className="mt-8 max-w-2xl">
      <h2 className="text-4xl font-display font-bold text-text leading-[1.2] mb-3">
        Choose your vault folder
      </h2>
      <p className="text-xl text-text-muted mb-8 leading-relaxed">
        Amethyst stores journal entries and member profiles as plain files in a folder you own.
        Pick a folder to get started.
      </p>

      <div className="card rounded-xl border-2 bg-raised p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-accent-deep/50 border border-accent-bright/40 shadow-glow flex items-center justify-center mb-6">
          <FolderOpen className="w-8 h-8 text-accent-bright" />
        </div>
        <h3 className="text-xl font-display font-semibold text-text mb-2">
          Select a folder
        </h3>
        <p className="text-sm text-text-muted mb-6 leading-relaxed">
          All journal entries, member profiles, and settings will be stored in this folder.
          The folder must be accessible by this application.
        </p>
        <button
          onClick={selectVaultFolder}
          className="btn-primary w-full"
        >
          Open vault
        </button>
      </div>
    </section>
  );
}

function OnboardingFeatures({ onProceed }: { onProceed: () => void }) {
  return (
    <section className="mt-8 max-w-2xl">
      <h2 className="text-4xl font-display font-bold text-text leading-[1.2] mb-3">
        What can you do with Amethyst?
      </h2>
      <p className="text-xl text-text-muted mb-8 leading-relaxed">
        Manage your inner system and record your thoughts.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-2xl">
        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <LayoutDashboard className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Members</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Add, view, and manage members of your system
              </p>
            </div>
          </div>
        </div>

        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Journal</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Write and organize entries with tags, entries, and rich formatting
              </p>
            </div>
          </div>
        </div>

        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 text-accent-bright" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-secondary">Settings</p>
              <p className="text-3xl font-bold text-text mt-0.5">
                Customize appearance, themes, and vault management
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button onClick={onProceed} className="btn-primary w-full">
          Let's get started
        </button>
      </div>
    </section>
  );
}