import { useState } from 'react';
import { Moon, Sun, Shield, FolderOpen, Copy, Palette, Monitor } from 'lucide-react';

export function SettingsPage({ vaultPath, onCloseVault }: { vaultPath: string | undefined; onCloseVault: () => void }) {
  const [appearance, setAppearance] = useState<'dark' | 'light'>('dark');
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>('system');

  const copyPath = async () => {
    if (navigator.clipboard && vaultPath) {
      try {
        await navigator.clipboard.writeText(vaultPath);
      } catch {
        // clipboard unavailable; ignore
      }
    }
  };

  return (
    <main className="p-6">
      <header className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text">Settings</h2>
        <button
          onClick={onCloseVault}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors"
        >
          <FolderOpen className="w-4 h-4" /> Open a different vault
        </button>
      </header>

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
            <p className="text-xs text-text-muted mb-2">Theme</p>
            <div className="flex gap-2">
              <button
                onClick={() => setAppearance('dark')}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                  appearance === 'dark' ? 'bg-accent-deep text-text' : 'bg-raised text-text-secondary hover:text-text'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark
              </button>
              <button
                onClick={() => setAppearance('light')}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                  appearance === 'light' ? 'bg-accent-deep text-text' : 'bg-raised text-text-secondary hover:text-text'
                }`}
              >
                <Sun className="w-4 h-4" /> Light
              </button>
            </div>

            {/* Theme thumbnails */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('dark')}
                className={`rounded-md p-2 transition-colors ${
                  theme === 'dark' ? 'bg-accent-deep/40 text-text' : 'bg-surface'
                }`}
              >
                <div className="h-8 w-8 rounded-md bg-amethystDark" aria-label="Dark theme preview" />
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`rounded-md p-2 transition-colors ${
                  theme === 'light' ? 'bg-accent-deep/40 text-text' : 'bg-surface'
                }`}
              >
                <div className="h-8 w-8 rounded-md bg-amethystLight" aria-label="Light theme preview" />
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`rounded-md p-2 transition-colors ${
                  theme === 'system' ? 'bg-accent-deep/40 text-text' : 'bg-surface'
                }`}
              >
                <div className="h-8 w-8 rounded-md bg-amethystSystem" aria-label="System theme preview" />
              </button>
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

            {/* Use system theme toggle */}
            <div className="mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme === 'system'}
                  onChange={() => setTheme('system')}
                  className="w-4 h-4 rounded border border-border cursor-pointer"
                />
                <span className="text-sm text-text">Use system theme</span>
              </label>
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
