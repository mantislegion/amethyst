import { Greeting, MemberSwitcher, QuickActions } from './subcomponents';
import { Plus, Search, Link, LayoutDashboard, Heart, Users, Image, BookOpen, Star, Clock } from 'lucide-react';
import type { Page, JournalEntry } from '../types';
import { useVault } from '../context/VaultContext';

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

export default function HomePage({ setActivePage }: { setActivePage: (page: Page) => void }) {
  const { members, systemMetadata, loadingMembers } = useVault();
  const membersActive = members.filter((m) => m.status !== 'away').length;

  return (
    <main className="p-6 serif">
      <Greeting />
      <MemberSwitcher />
      <QuickActions setActivePage={setActivePage} />

      {/* Hero */}
      <section className="mt-8 max-w-2xl">
        <h2 className="text-4xl font-display font-bold text-text leading-[1.2] mb-3">
          Welcome back.
        </h2>
        <p className="text-xl text-text-muted mb-8 leading-relaxed">
          Your system is valid. Your thoughts matter.
        </p>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-2xl">
          <div className="card rounded-xl border-2 bg-raised p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-4 h-4 text-accent-bright" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">Entries Today</p>
                <p className="text-3xl font-bold text-text mt-0.5">0</p>
              </div>
            </div>
          </div>

          <div className="card rounded-xl border-2 bg-raised p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-accent-bright" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">Members Active</p>
                <p className="text-3xl font-bold text-text mt-0.5">{membersActive}</p>
              </div>
            </div>
          </div>

          <div className="card rounded-xl border-2 bg-raised p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
                <Star className="w-4 h-4 text-accent-bright" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">Fronts This Week</p>
                <p className="text-3xl font-bold text-text mt-0.5">0</p>
              </div>
            </div>
          </div>

          <div className="card rounded-xl border-2 bg-raised p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-accent-deep/30 border border-accent-bright/30 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 text-accent-bright" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">Total Hours</p>
                <p className="text-3xl font-bold text-text mt-0.5">0h 0m</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Entries */}
      <section className="mt-12">
        <h3 className="text-lg font-display font-semibold text-text mb-4">Recent Entries</h3>
        <div className="space-y-3 max-w-2xl">
          {/* Placeholder - entries will load from vault when available */}
          <p className="text-text-muted">No entries yet. Create your first entry using the New Entry button.</p>
        </div>
      </section>
    </main>
  );
}
