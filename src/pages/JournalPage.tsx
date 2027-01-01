import { useMemo, useState } from 'react';
import { useVault } from '../context/VaultContext';
import { Plus, Search, BookOpen } from 'lucide-react';
import type { JournalEntry } from '../types';

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

function Tag({ text }: { text: string }) {
  return (
    <span className="pill" style={{ backgroundColor: 'var(--accent-deep)', color: 'var(--text)' }}>
      {text}
    </span>
  );
}

export default function JournalPage() {
  const {
    members,
    currentMemberId,
    entries,
    loadingEntries,
    writeEntry,
    deleteEntry,
    getNextEntryId,
  } = useVault();

  const [query, setQuery] = useState('');
  // The entry being edited, either a new unsaved one or an existing one.
  const [draft, setDraft] = useState<JournalEntry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tagText, setTagText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.toLowerCase();
    return entries.filter(
      (e) => e.title.toLowerCase().includes(q) || (e.body && e.body.toLowerCase().includes(q))
    );
  }, [entries, query]);

  const memberName = (id: string | undefined) =>
    id ? members.find((m) => m.id === id)?.name ?? 'Unknown' : 'System';

  const openNew = async () => {
    setError(undefined);
    try {
      const id = await getNextEntryId();
      const now = new Date().toISOString();
      setDraft({
        id,
        title: '',
        body: '',
        memberId: currentMemberId,
        tags: [],
        createdAt: now,
        updatedAt: now,
      });
      setTagText('');
      setIsNew(true);
    } catch (err) {
      setError(`Couldn't start a new entry: ${errorMessage(err)}`);
    }
  };

  const openEdit = (entry: JournalEntry) => {
    setError(undefined);
    setDraft({ ...entry });
    setTagText((entry.tags ?? []).join(', '));
    setIsNew(false);
  };

  const closeEditor = () => {
    setDraft(null);
    setError(undefined);
  };

  const save = async () => {
    if (!draft) return;
    const title = draft.title.trim();
    if (!title && !draft.body.trim()) {
      setError('Add a title or some text before saving.');
      return;
    }
    const tags = tagText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    setError(undefined);
    try {
      await writeEntry({ ...draft, title, tags, updatedAt: new Date().toISOString() });
      setDraft(null);
    } catch (err) {
      setError(`Couldn't save this entry: ${errorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    setError(undefined);
    try {
      await deleteEntry(id);
      if (draft?.id === id) setDraft(null);
    } catch (err) {
      setError(`Couldn't delete this entry: ${errorMessage(err)}`);
    }
  };

  // ---- Editor ----
  if (draft) {
    return (
      <main className="p-6 serif">
        <header className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">{isNew ? 'New entry' : 'Edit entry'}</h2>
          <div className="flex items-center gap-2">
            <button onClick={closeEditor} disabled={saving} className="btn-ghost">
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save entry'}
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="mb-4 text-sm text-red-400">
            {error}
          </p>
        )}

        <div className="space-y-4 max-w-2xl">
          <label className="block">
            <span className="text-xs text-text-muted">Title</span>
            <input
              autoFocus
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Untitled"
              className="field mt-1"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-text-muted">Written by</span>
              <select
                value={draft.memberId ?? ''}
                onChange={(e) => setDraft({ ...draft, memberId: e.target.value || undefined })}
                className="field mt-1"
              >
                <option value="">System</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-text-muted">Tags (comma-separated)</span>
              <input
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                placeholder="reflection, work"
                className="field mt-1"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs text-text-muted">Entry</span>
            <textarea
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              rows={14}
              placeholder="Write freely…"
              className="field mt-1 min-h-[240px] resize-y"
            />
          </label>
        </div>
      </main>
    );
  }

  // ---- List ----
  return (
    <main className="p-6 serif">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-text">Journal</h2>
          <p className="text-sm text-text-muted mt-1">
            {filtered.length === 0 && !loadingEntries
              ? 'No entries yet.'
              : `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'} total`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="journal-search" className="sr-only">
            Search journal entries by title or body
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="journal-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search entries…"
              className="rounded-md bg-raised border border-border text-sm text-text pl-9 pr-3 py-2 w-64 placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
            />
          </div>
          <button onClick={openNew} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New entry
          </button>
        </div>
      </header>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {loadingEntries ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="animate-pulse bg-raised rounded-lg border-2 p-5">
              <div className="h-4 bg-border/40 rounded w-1/3 mb-3" />
              <div className="h-3 bg-border/40 rounded w-full mb-2" />
              <div className="h-3 bg-border/40 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        query ? (
          <div className="bg-raised rounded-lg border-2 p-10 text-center">
            <Search className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted mb-4">
              No matches for '<span className="font-medium text-text">{query}</span>'.
            </p>
            <p className="text-sm text-text-secondary">
              Try a different search term or{' '}
              <button
                onClick={() => setQuery('')}
                className="underline text-accent-bright hover:text-accent-bright/80"
              >
                clear search
              </button>
              .
            </p>
          </div>
        ) : (
          <div className="bg-raised rounded-lg border-2 p-10 text-center">
            <BookOpen className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted mb-4">
              A journal is where the headspace leaves marks. Write an entry to start the record.
            </p>
            <button onClick={openNew} className="btn-primary">
              Write the first entry
            </button>
          </div>
        )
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
                <p className="text-sm text-text-secondary whitespace-pre-wrap line-clamp-3">
                  {entry.body}
                </p>
              )}

              <footer className="flex items-center gap-3 pt-2 border-t-2">
                <span className="text-xs text-accent-bright">{memberName(entry.memberId)}</span>
                <div className="flex flex-wrap gap-1.5">
                  {(entry.tags ?? []).map((tag, i) => (
                    <Tag key={`${tag}-${i}`} text={tag} />
                  ))}
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <button
                    onClick={() => openEdit(entry)}
                    className="text-xs text-text-muted hover:text-text transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => remove(entry.id)}
                    className="text-xs text-text-muted hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
