import { useVault } from '../context/VaultContext';
import { useMemberStore } from '../stores/MemberStore';
import { Plus, Users, Settings, BookOpen } from 'lucide-react';
import type { Page } from '../types';

export function Greeting() {
  const { vaultPath } = useVault();
  const { members, currentMemberId, setCurrentMemberId } = useMemberStore();

  const currentMember = members.find((m) => m.id === currentMemberId);

  return (
    <header className="mb-6">
      <h1 className="text-2xl font-display font-bold text-text mb-2">
        {currentMember ? currentMember.emoji : '💎'} {currentMember?.name ?? 'The System'}
      </h1>
      {currentMember && (
        <p className="text-sm text-text-muted">
          {currentMember.pronouns}
        </p>
      )}
      {vaultPath && (
        <p className="text-text-muted mt-1 text-sm">
          {vaultPath.split(/[\\/]/).pop()}
        </p>
      )}
    </header>
  );
}

export function MemberSwitcher() {
  const { members, currentMemberId, setCurrentMemberId } = useMemberStore();

  return (
    <div className="mt-4">
      <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-2">
        Viewing as
      </p>
      <div className="flex items-center gap-1.5 flex-wrap">
        {members.map((member) => (
          <button
            key={member.id}
            onClick={() => setCurrentMemberId(member.id)}
            title={member.name}
            className={`
              rounded-full border-2 ${member.id === currentMemberId ? 'border-accent-bright' : 'border-border/60'}
              bg-${member.color}33 text-${member.color}
              transition-all duration-150 px-3 py-1.5 text-xs font-medium
            `}
          >
            {member.emoji}
            <span className="sr-only">{member.name}</span>
          </button>
        ))}
        <button
          onClick={() => setCurrentMemberId(undefined)}
          title="View as System"
          className={`
            rounded-full border-2 ${!currentMemberId ? 'border-accent-bright' : 'border-border/60'}
            bg-raised/60 text-text-secondary hover:bg-raised/80 transition-all duration-150 px-3 py-1.5 text-xs font-medium
          `}
        >
          <span className="text-xs font-medium text-text-secondary">S</span>
          <span className="sr-only">System</span>
        </button>
      </div>
    </div>
  );
}

export function QuickActions({ setActivePage }: { setActivePage: (page: Page) => void }) {
  const actions: { icon: typeof Plus; label: string; page: Page; description?: string }[] = [
    { icon: BookOpen, label: 'New entry', page: 'journal', description: 'Write a journal entry' },
    { icon: Users, label: 'Members', page: 'members', description: 'Manage system members' },
    { icon: Settings, label: 'Settings', page: 'settings', description: 'App preferences' },
  ];

  return (
    <div className="mt-8">
      <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-2">
        Quick actions
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {actions.map(({ icon: Icon, label, page, description }) => (
          <button
            key={page}
            onClick={() => setActivePage(page)}
            className={`
              rounded-lg bg-surface border border-border/60 px-4 py-3 text-sm text-text-secondary hover:text-text hover:border-accent-deep transition-colors
              data-[state=active]:bg-accent-deep/40 data-[state=active]:text-text
            `}
          >
            <Icon className="w-4 h-4 text-accent-bright" />
            <span className="truncate ml-2">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
