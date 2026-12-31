import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { Plus, Search, Type, Italic, Underline, Link, List, ListOrdered, Image, BookOpen } from 'lucide-react';
import type { Page, JournalEntry } from '../types';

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

function ToolButton({ icon: Icon, onClick, title, active }: { icon: React.ComponentType; onClick: () => void; title: string; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`
        rounded-md bg-surface border border-border/60 px-2.5 py-1.5 text-xs text-text-secondary hover:text-text hover:bg-raised/70 transition-colors
        ${active ? 'bg-accent-deep/40 text-text' : ''}
      `}
    >
      <span className="w-3.5 h-3.5 flex items-center justify-center">
        <Icon />
      </span>
    </button>
  );
}

export function JournalPage({ setActivePage }: { setActivePage: (page: Page) => void }) {
  const { members, currentMemberId, entries: vaultEntries, writeEntry, deleteEntry: deleteVaultEntry } = useVault();
  const [entries, setEntries] = useState<JournalEntry[]>(vaultEntries || []);
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toolbar, setToolbar] = useState<'idle' | 'editing'>('idle');

  // Sync entries from vault on mount
  useEffect(() => {
    if (vaultEntries && vaultEntries.length > 0) {
      setEntries(vaultEntries);
    }
  }, [vaultEntries]);

  const filtered = query.trim()
    ? entries.filter((e) => (e.title + e.body).toLowerCase().includes(query.toLowerCase()))
    : entries;

  const newEntry = () => {
    const now = new Date().toISOString();
    setEditingId('new');
    const newEntry: JournalEntry = {
      id: `e-${Date.now()}`,
      title: '',
      body: '',
      memberId: currentMemberId,
      tags: [],
      createdAt: now,
      updatedAt: now,
    };
    // Add to state (will be saved when editing is confirmed)
    setEntries((prev) => [newEntry, ...prev]);
    setEditingId('new');
    setToolbar('editing');
  };

  const saveEntry = (id: string) => {
    const entryToSave = entries.find((e) => e.id === id);
    if (entryToSave) {
      const updatedEntry = {
        ...entryToSave,
        updatedAt: new Date().toISOString(),
        tags: entryToSave.tags || [],
      };
      writeEntry(updatedEntry);
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? updatedEntry : e))
      );
    }
    setEditingId(null);
    setToolbar('idle');
  };

  const deleteEntry = async (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (editingId === id) setEditingId(null);
    // Delete from vault
    await deleteVaultEntry(id);
  };

  const memberName = (id: string | undefined) =>
    id ? members.find((m) => m.id === id)?.name ?? 'Unknown' : 'System';

  return (
    <main className="p-6 serif">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-text">Journal</h2>
          <p className="text-sm text-text-muted mt-1">
            {entries.length === 0 ? 'No entries yet.' : `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} total`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search entries…"
              className="rounded-md bg-raised border border-border text-sm text-text pl-9 pr-3 py-2 w-64 placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
            />
          </div>
          <button onClick={newEntry} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New entry
          </button>
        </div>
      </header>

      {entries.length === 0 ? (
        <div className="bg-raised rounded-lg border-2 p-10 text-center">
          <p className="text-text-muted mb-4">
            A journal is where the headspace leaves marks. Write an entry to start the record.
          </p>
          <button onClick={newEntry} className="btn-primary">Write the first entry</button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <article key={entry.id} className="bg-raised rounded-lg border-2 p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-medium text-text line-clamp-2">{entry.title || 'Untitled'}</h3>
                <span className="text-xs text-text-muted flex-shrink-0">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
              </header>

              {entry.body && (
                <p className="text-sm text-text-secondary mt-1 line-clamp-3 whitespace-pre-wrap max-h-40">
                  {entry.body}
                </p>
              )}

              <footer className="flex items-center gap-3 pt-2 border-t border-2">
                <span className="text-xs text-accent-bright">{memberName(entry.memberId)}</span>
                <div className="flex gap-1.5 text-xs text-text-muted">
                  {entry.tags?.map((tag: string, i) => (
                    <Tag key={i} text={tag} />
                  ))}
                </div>
                <button onClick={() => setEditingId(entry.id)} className="text-xs text-text-muted hover:text-text transition-colors">
                  Edit
                </button>
                <button onClick={() => deleteEntry(entry.id)} className="text-xs text-text-muted hover:text-red-400 transition-colors">
                  Delete
                </button>
              </footer>

              {/* Rich-text toolbar when editing */}
              {editingId === entry.id && (
                <div className="mt-3 pt-3 border-t border-2 flex flex-wrap gap-1.5">
                  <ToolButton
                    icon={Type}
                    onClick={() => setToolbar('editing')}
                    title="Bold"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={Italic}
                    onClick={() => setToolbar('editing')}
                    title="Italic"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={Underline}
                    onClick={() => setToolbar('editing')}
                    title="Underline"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={Link}
                    onClick={() => setToolbar('editing')}
                    title="Link"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={List}
                    onClick={() => setToolbar('editing')}
                    title="Bulleted list"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={ListOrdered}
                    onClick={() => setToolbar('editing')}
                    title="Numbered list"
                    active={toolbar === 'editing'}
                  />
                  <ToolButton
                    icon={Image}
                    onClick={() => setToolbar('editing')}
                    title="Image"
                    active={toolbar === 'editing'}
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
