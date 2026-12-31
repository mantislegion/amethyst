import { useState, useEffect, useMemo } from 'react';
import { useVault } from '../context/VaultContext';
import { Plus, Users, Search } from 'lucide-react';
import type { Member } from '../types';

const EMPTY_MEMBER: Omit<Member, 'id'> = {
  name: '',
  pronouns: '',
  nicknames: [],
  emoji: '🔮',
  color: '#9565E8',
  description: '',
  roles: [],
  tags: [],
  birthday: '',
  formationDate: null,
  fieldValues: {},
  theme: { accent: '#9565E8', layout: 'default' },
  source: 'manual',
};

export default function MembersPage() {
  const { members: vaultMembers, currentMemberId, setCurrentMemberId, readMember, writeMember, deleteMember: deleteVaultMember, getNextMemberId, loadingMembers } = useVault();
  const [members, setMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Member>({} as Member);

  // Sync members from vault on mount/update - always sync to avoid stale state
  useEffect(() => {
    setMembers(vaultMembers || []);
  }, [vaultMembers]);

  // Filter members by search query (case-insensitive substring match on name and nicknames)
  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;
    const query = searchQuery.toLowerCase();
    return members.filter((m) =>
      m.name.toLowerCase().includes(query) ||
      m.nicknames.some((n) => n.toLowerCase().includes(query))
    );
  }, [members, searchQuery]);

  const startAdd = async () => {
    // Generate a new member ID
    const newId = await getNextMemberId();
    setDraft({ ...EMPTY_MEMBER, id: newId });
    setAdding(true);
  };

  const saveMember = () => {
    if (!draft.name.trim()) return;
    writeMember(draft);
    setMembers((prev) => [...prev, draft]);
    setAdding(false);
    setCurrentMemberId(draft.id);
  };

  const removeMember = (id: string) => {
    deleteVaultMember(id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (currentMemberId === id) setCurrentMemberId(undefined);
  };

  return (
    <main className="p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-text">Members</h2>
          <p className="text-sm text-text-muted mt-1">
            {filteredMembers.length === 0 && !loadingMembers
              ? 'No members yet — add the first one.'
              : `${filteredMembers.length} ${filteredMembers.length === 1 ? 'member' : 'members'} in this vault`}
          </p>
        </div>
        <button onClick={startAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add member
        </button>
      </header>

      {/* Loading state with skeleton */}
      {loadingMembers ? (
        <div className="bg-surface rounded-lg border border-border p-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-border/40" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-border/40 rounded w-3/4" />
                    <div className="h-3 bg-border/40 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Search bar */
        <div className="mb-4">
          <label htmlFor="member-search" className="sr-only">
            Search members by name or nickname
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="member-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search members…"
              className="rounded-md bg-raised border border-border text-sm text-text pl-9 pr-3 py-2 w-full md:w-64 placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
            />
          </div>
        </div>
      )}

      {adding ? (
        <div className="bg-surface rounded-lg border border-border p-4 mb-6 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <label className="col-span-2 block">
              <span className="text-xs text-text-muted">Name</span>
              <input
                autoFocus
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && saveMember()}
                placeholder="How they'd like to be called"
                className="w-full mt-1 rounded-md bg-raised border border-border text-sm text-text px-3 py-2
                  placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
              />
            </label>
            <label className="block">
              <span className="text-xs text-text-muted">Pronouns</span>
              <input
                value={draft.pronouns}
                onChange={(e) => setDraft({ ...draft, pronouns: e.target.value })}
                placeholder="they/them"
                className="w-full mt-1 rounded-md bg-raised border border-border text-sm text-text px-3 py-2
                  placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs text-text-muted">Emoji</span>
              <input
                value={draft.emoji}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value || '🔮' })}
                className="w-full mt-1 rounded-md bg-raised border border-border text-sm text-text px-3 py-2
                  focus:outline-none focus:border-accent-bright"
              />
            </label>
            <label className="col-span-2 block">
              <span className="text-xs text-text-muted">Roles (comma-separated)</span>
              <input
                value={draft.roles.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    roles: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="Front, co-front, alt"
                className="w-full mt-1 rounded-md bg-raised border border-border text-sm text-text px-3 py-2
                  placeholder:text-text-muted focus:outline-none focus:border-accent-bright"
              />
            </label>
          </div>
          <div className="flex gap-2">
            <button onClick={saveMember} className="btn-primary">Save member</button>
            <button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button>
          </div>
        </div>
      ) : null}

      {/* Empty state or filtered results */}
      {!loadingMembers && filteredMembers.length === 0 ? (
        searchQuery ? (
          <div className="bg-surface rounded-lg border border-border p-10 text-center">
            <Search className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted mb-4">
              No matches for '<span className="font-medium text-text">{searchQuery}</span>'.
            </p>
            <p className="text-sm text-text-secondary">
              Try a different search term or <button
                onClick={() => setSearchQuery('')}
                className="underline text-accent-bright hover:text-accent-bright/80"
              >clear search</button>.
            </p>
          </div>
        ) : (
          <div className="bg-surface rounded-lg border border-border p-10 text-center">
            <Users className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted mb-4">
              Members are the people (or beings) who share this headspace.
              Start with one to build out your system.
            </p>
            <button
              onClick={startAdd}
              className="btn-primary"
            >
              Add first member
            </button>
          </div>
        )
      ) : (
        !loadingMembers && (
          <div className="grid grid-cols-2 gap-4">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className={`bg-surface rounded-lg border p-4 transition-colors ${
                  member.id === currentMemberId ? 'border-accent-bright' : 'border-border hover:border-text-muted'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ backgroundColor: member.color }}
                  >
                    {member.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-text truncate">{member.name}</h3>
                    <p className="text-xs text-text-muted truncate">
                      {member.pronouns || 'no pronouns set'}
                      {member.roles.length > 0 ? ` · ${member.roles.join(', ')}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.id !== currentMemberId && (
                    <button
                      onClick={() => setCurrentMemberId(member.id)}
                      className="btn-ghost text-xs"
                    >
                      View as
                    </button>
                  )}
                  <button
                    onClick={() => removeMember(member.id)}
                    className="text-xs text-text-muted hover:text-red-400 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </main>
  );
}