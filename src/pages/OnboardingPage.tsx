import { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { FolderOpen, Moon, Shield, Users, BookOpen, Settings } from 'lucide-react';

type Step = 'welcome' | 'vault' | 'features';

export function OnboardingPage({
  onVaultPickStart,
  onComplete,
}: {
  onVaultPickStart: () => void;
  onComplete: () => void;
}) {
  const { selectVaultFolder, picking, pickerError } = useVault();
  const [step, setStep] = useState<Step>('welcome');

  const openVault = async () => {
    onVaultPickStart();
    const opened = await selectVaultFolder();
    if (opened) setStep('features');
  };

  return (
    <main className="flex-1 flex flex-col relative overflow-hidden">
      <div className="flex-1 p-6 max-w-3xl mx-auto">
        {step === 'welcome' && <OnboardingWelcome onStart={() => setStep('vault')} />}
        {step === 'vault' && (
          <OnboardingVault onOpen={openVault} busy={picking} error={pickerError} />
        )}
        {step === 'features' && <OnboardingFeatures onProceed={onComplete} />}
      </div>
    </main>
  );
}

function OnboardingWelcome({ onStart }: { onStart: () => void }) {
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
        <button onClick={onStart} className="btn-primary w-full">
          Get started with a vault folder
        </button>
      </div>
    </section>
  );
}

function OnboardingVault({
  onOpen,
  busy,
  error,
}: {
  onOpen: () => void;
  busy: boolean;
  error: string | undefined;
}) {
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
        <h3 className="text-xl font-display font-semibold text-text mb-2">Select a folder</h3>
        <p className="text-sm text-text-muted mb-6 leading-relaxed">
          All journal entries, member profiles, and settings will be stored in this folder.
          The folder must be accessible by this application.
        </p>
        <button onClick={onOpen} disabled={busy} className="btn-primary w-full">
          {busy ? 'Opening…' : 'Open vault'}
        </button>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-400 text-left">
            {error}
          </p>
        )}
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
              <Users className="w-4 h-4 text-accent-bright" />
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
                Write and organize entries with tags and member attribution
              </p>
            </div>
          </div>
        </div>

        <div className="card rounded-xl border-2 bg-raised p-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
              <Settings className="w-4 h-4 text-accent-bright" />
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
