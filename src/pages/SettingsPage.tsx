import { useState } from 'react';
import { Moon, Sun, Shield, Copy, Check, X, Monitor } from 'lucide-react';

export default function SettingsPage({ vaultPath, onCloseVault, theme, setTheme }: { vaultPath: string | undefined; onCloseVault: () => void; theme: 'system' | 'dark' | 'light'; setTheme: (theme: 'system' | 'dark' | 'light') => void }) {
  const [appearance, setAppearance] = useState<'dark' | 'light'>('dark');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const copyPath = async () => {
    if (navigator.clipboard && vaultPath) {
      try {
        await navigator.clipboard.writeText(vaultPath);
      } catch {
        // clipboard unavailable; ignore
      }
    }
  };

  const handleClearVault = () => {
    setShowClearConfirm(false);
    onCloseVault();
  };

  return (
    <main className="p-6">
      <header className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text">Settings</h2>
        <button
          onClick={() => setShowClearConfirm(true)}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-red-400 transition-colors"
          aria-label="Clear vault"
        >
          <X className="w-4 h-4" /> Clear vault
        </button>
      </header>

      {/* Clear vault confirmation modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface rounded-lg border border-border p-6 w-full max-w-sm mx-4">
            <h3 className="text-lg font-medium text-text mb-2">Clear vault?</h3>
            <p className="text-sm text-text-muted mb-4">
              This will disconnect the current vault. You will need to select a new vault to continue.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-3 py-1.5 text-sm text-text-secondary hover:text-text transition-colors"
                aria-label="Cancel"
              >
                Cancel
              </button>
              <button
                onClick={handleClearVault}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                aria-label="Confirm clear vault"
              >
                <X className="w-4 h-4" /> Clear vault
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Vault */}
        <div>
          <h3 className="text-base font-medium text-text mb-3">Vault</h3>
          <div className="bg-surface rounded-lg border border-border p-4">
            <p className="text-xs text-text-muted mb-1">Vault path</p>
            <div className="flex items-center gap-2">
              <p className="text-sm break-all text-text-secondary flex-1">{vaultPath || 'No vault selected'}</p>
              {vaultPath && (
                <button
                  onClick={copyPath}
                  className="p-1 rounded hover:bg-raised text-text-muted hover:text-text transition-colors"
                  title="Copy path"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-xs text-text-muted mt-3">
              All journal entries, member profiles, and settings live in this folder. Nothing leaves your machine.
            </p>
          </div>
        </div>

        {/* Appearance */}
        <div>
          <h3 className="text-base font-medium text-text mb-3">Appearance</h3>
          <div className="bg-surface rounded-lg border border-border p-4">
            <p className="text-xs text-text-muted mb-3">Theme</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
              <div className="flex gap-1 bg-raised rounded-lg p-1">
                <button
                  onClick={() => setTheme('system')}
                  type="button"
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                    theme === 'system'
                      ? 'bg-accent-deep text-text'
                      : 'text-text-secondary hover:text-text'
                  }`}
                  aria-pressed={theme === 'system'}
                  aria-label="System theme"
                >
                  <Monitor className="w-4 h-4" />
                  System
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  type="button"
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                    theme === 'dark'
                      ? 'bg-accent-deep text-text'
                      : 'text-text-secondary hover:text-text'
                  }`}
                  aria-pressed={theme === 'dark'}
                  aria-label="Dark theme"
                >
                  <Moon className="w-4 h-4" />
                  Dark
                </button>
                <button
                  onClick={() => setTheme('light')}
                  type="button"
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                    theme === 'light'
                      ? 'bg-accent-deep text-text'
                      : 'text-text-secondary hover:text-text'
                  }`}
                  aria-pressed={theme === 'light'}
                  aria-label="Light theme"
                >
                  <Sun className="w-4 h-4" />
                  Light
                </button>
              </div>
              <span className="text-xs text-text-muted whitespace-nowrap">
                Current: <span className="font-medium text-text capitalize">{theme}</span>
              </span>
            </div>

            {/* Accent swatches */}
            <div className="mt-4 grid grid-cols-5 gap-1">
              <button
                style={{ backgroundColor: '#A77AF5', borderRadius: '4px' }}
                aria-label="Accent: bright purple"
                className="p-1 rounded transition-colors hover:shadow-lg"
              />
              <button
                style={{ backgroundColor: '#7651C9', borderRadius: '4px' }}
                aria-label="Accent: deep purple"
                className="p-1 rounded transition-colors hover:shadow-lg"
              />
              <button
                style={{ backgroundColor: '#B48BF7', borderRadius: '4px' }}
                aria-label="Accent: soft purple"
                className="p-1 rounded transition-colors hover:shadow-lg"
              />
              <button
                style={{ backgroundColor: '#8B6FE8', borderRadius: '4px' }}
                aria-label="Accent: muted purple"
                className="p-1 rounded transition-colors hover:shadow-lg"
              />
              <button
                style={{ backgroundColor: '#5E46A8', borderRadius: '4px' }}
                aria-label="Accent: dark purple"
                className="p-1 rounded transition-colors hover:shadow-lg"
              />
            </div>
          </div>
        </div>

        {/* Security & Privacy */}
        <div>
          <h3 className="text-base font-medium text-text mb-3">Security & Privacy</h3>
          <div className="bg-surface rounded-lg border border-border p-4 space-y-4">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-accent-bright flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-text font-medium">No telemetry</p>
                <p className="text-sm text-text-muted">Amethyst makes no external calls and tracks nothing.</p>
              </div>
            </div>
          </div>
        </div>

        {/* About */}
        <div>
          <h3 className="text-base font-medium text-text mb-3">About</h3>
          <p className="text-sm text-text-muted">
            Amethyst v1 — local-first journaling and member management for plural systems.
          </p>
          <p className="text-xs text-text-muted mt-2">Built with Electron, React, and TypeScript.</p>
        </div>
      </div>
    </main>
  );
}
