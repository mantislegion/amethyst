import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { Plus, Users } from 'lucide-react';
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

export function MembersPage() {
  const { members: vaultMembers, currentMemberId, setCurrentMemberId, readMember, writeMember, deleteMember: deleteVaultMember } = useVault();
  const [members, setMembers] = useState<Member[]>(vaultMembers || []);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Member>({} as Member);

  // Sync members from vault on mount/update
  useEffect(() => {
    if (vaultMembers && vaultMembers.length > 0) {
      setMembers(vaultMembers);
    }
  }, [vaultMembers]);

  const startAdd = () => {
    setDraft({ ...EMPTY_MEMBER, id: '' });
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
            {members.length === 0
              ? 'No members yet — add the first one.'
              : `${members.length} ${members.length === 1 ? 'member' : 'members'} in this vault`}
          </p>
        </div>
        <button onClick={startAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add member
        </button>
      </header>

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

      {members.length === 0 && !adding ? (
        <div className="bg-surface rounded-lg border border-border p-10 text-center">
          <Users className="w-8 h-8 text-text-muted mx-auto mb-3" />
          <p className="text-text-muted mb-4">
            Members are the people (or beings) who share this headspace.
            Start with one to build out your system.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {members.map((member) => (
            <div
              key={member.id}
              className={`bg-surface rounded-lg border p-4 transition-colors ${
                member.id === currentMemberId ? 'border-accent-bright' : 'border-border hover:border-text-muted'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                  style={{ backgroundColor: `${member.color}33` }}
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
      )}
    </main>
  );
}
