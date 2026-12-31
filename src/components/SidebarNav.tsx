import React from 'react';
import { useMemberStore } from '../stores/MemberStore';
import { LayoutDashboard, BookOpen, Users, Settings } from 'lucide-react';
import type { Page } from '../types';

function BrandStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5 14.7 9.3 22.5 12 14.7 14.7 12 22.5 9.3 14.7 1.5 12 9.3 9.3Z" />
    </svg>
  );
}

export function SidebarNav({
  currentMemberId,
  setCurrentMemberId,
  activePage,
  setActivePage,
}: {
  currentMemberId: string | undefined;
  setCurrentMemberId: (id: string | undefined) => void;
  activePage: Page;
  setActivePage: (page: Page) => void;
}) {
  const { members } = useMemberStore();

  const activeCount = members.filter((m) => m.status !== 'away').length;
  const awayCount = members.length - activeCount;

  const navItems: { label: string; icon: React.ComponentType<{ className?: string }>; page: Page }[] = [
    { label: 'Home', icon: LayoutDashboard, page: 'home' },
    { label: 'Journal', icon: BookOpen, page: 'journal' },
    { label: 'Members', icon: Users, page: 'members' },
    { label: 'Settings', icon: Settings, page: 'settings' },
  ];

  return (
    <aside className="w-52 flex-shrink-0 min-h-screen p-4 bg-surface/60 backdrop-blur-md border-r border-border/60 flex flex-col">
      {/* Brand */}
      <div className="flex items-center gap-3 px-2 py-3">
        <div className="w-9 h-9 rounded-xl bg-accent-deep/50 border border-accent-bright/40 shadow-glow flex items-center justify-center">
          <BrandStar className="w-5 h-5 text-accent-bright" />
        </div>
        <div>
          <h3 className="text-sm font-semibold font-display text-text leading-tight">Amethyst</h3>
          <p className="text-xs text-text-muted">Local journal</p>
        </div>
      </div>

      {/* System badge */}
      <div className="mx-2 mb-6 rounded-lg bg-raised/60 border border-border/60 px-3 py-2.5">
        <p className="text-xs font-semibold text-text truncate">
          {currentMemberId ? members.find((m) => m.id === currentMemberId)?.name ?? 'System' : 'System'}
          &nbsp;· Andromeda
        </p>
        <p className="text-xs text-text-muted mt-0.5">
          {activeCount} active · {awayCount} away
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col space-y-1 px-1" aria-label="Primary">
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => setActivePage(item.page)}
            className={
              activePage === item.page
                ? 'nav-item nav-item-active'
                : 'nav-item'
            }
            aria-current={activePage === item.page ? 'page' : undefined}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Viewing as */}
      <div className="mt-8 pt-4 border-t border-border/60 px-1 flex-1">
        <h4 className="text-xs font-medium text-text-muted px-3 mb-2">Viewing as</h4>
        <div className="flex flex-col gap-0.5">
          <button
            onClick={() => setCurrentMemberId(undefined)}
            className={
              currentMemberId === undefined ? 'nav-item nav-item-active' : 'nav-item'
            }
          >
            <span className="w-4 h-4 rounded-full bg-text-muted/40 border border-text-muted/60 text-[9px] flex items-center justify-center text-text-secondary font-semibold">
              S
            </span>
            <span className="truncate">System</span>
          </button>
          {members.map((member) => (
            <button
              key={member.id}
              onClick={() => setCurrentMemberId(member.id)}
              title={member.name}
              className={
                member.id === currentMemberId
                  ? 'nav-item nav-item-active'
                  : 'nav-item'
              }
            >
              <span
                className="w-4 h-4 rounded-full flex items-center justify-center text-[10px]"
                style={{
                  backgroundColor: member.color,
                  opacity: 0.25,
                  border: `1px solid ${member.color}`
                }}
              >
                {member.emoji}
              </span>
              <span className="truncate">{member.name}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
