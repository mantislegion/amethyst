import type { Member } from '../types';

export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  memberId: string | undefined;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// P1 placeholder data. P2 replaces this with vault-based loading.
export const DEMO_MEMBERS: Member[] = [
  {
    id: 'm-elliot',
    name: 'Elliot',
    pronouns: 'he/him',
    nicknames: ['Ellie'],
    emoji: '🦊',
    color: '#A77AF5',
    description:
      'The front. Keeps the household running and the to-do list in check, usually by color-coding it.',
    roles: ['Front'],
    tags: ['anxious', 'planner', 'homebody'],
    birthday: '03-14',
    formationDate: '2021',
    fieldValues: {},
    theme: { accent: '#A77AF5', layout: 'default' },
    source: 'manual',
    status: 'active',
  },
  {
    id: 'm-sable',
    name: 'Sable',
    pronouns: 'he/they',
    nicknames: [],
    emoji: '🐺',
    color: '#7651C9',
    description:
      'Protector and big-sister energy. Runs the school run and holds the line at family events.',
    roles: ['Co-Host'],
    tags: ['protector', 'animal', 'school'],
    birthday: '',
    formationDate: '2022',
    fieldValues: {},
    theme: { accent: '#7651C9', layout: 'default' },
    source: 'manual',
    status: 'active',
  },
  {
    id: 'm-lilith',
    name: 'Lilith',
    pronouns: 'she/her',
    nicknames: [],
    emoji: '🌑',
    color: '#B48BF7',
    description: 'Quiet and sharp. Draws the family portraits and shows up at night, stays till coffee.',
    roles: ['Front'],
    tags: ['artist', 'night-owl', 'cozy'],
    birthday: '10-31',
    formationDate: '2020',
    fieldValues: {},
    theme: { accent: '#B48BF7', layout: 'default' },
    source: 'manual',
    status: 'active',
  },
  {
    id: 'm-nova',
    name: 'Nova',
    pronouns: 'they/them',
    nicknames: [],
    emoji: '✨',
    color: '#8B6FE8',
    description: 'The party voice. Arrives with music and leaves with the snacks gone.',
    roles: ['Alt'],
    tags: ['chaotic', 'joy', 'dance'],
    birthday: '',
    formationDate: '2023',
    fieldValues: {},
    theme: { accent: '#8B6FE8', layout: 'default' },
    source: 'manual',
    status: 'active',
  },
  {
    id: 'm-juniper',
    name: 'Juniper',
    pronouns: 'she/they',
    nicknames: [],
    emoji: '🌿',
    color: '#5E46A8',
    description: 'The quiet one. Spends long stretches in the back; when she surfaces she is usually right.',
    roles: ['Alt'],
    tags: ['garden', 'slow', 'steady'],
    birthday: '',
    formationDate: '2019',
    fieldValues: {},
    theme: { accent: '#5E46A8', layout: 'default' },
    source: 'manual',
    status: 'away',
  },
];

export const DEMO_ENTRIES: JournalEntry[] = [
  {
    id: 'e-sable',
    title: 'School run, postmortem',
    body: 'The bus came at 9:05 and we were there at 9:04. Elliot takes the credit, I take the credit, the record keeps both.',
    memberId: 'm-sable',
    tags: ['school', 'protector'],
    createdAt: '2026-12-31T08:12:00',
    updatedAt: '2026-12-31T08:20:00',
  },
  {
    id: 'e-lilith',
    title: 'Quiet night',
    body: 'The house was quiet for hours for the first time in a while. Juniper is in the back, not gone — that is different, and it is worth saying out loud.',
    memberId: 'm-lilith',
    tags: ['personal', 'night'],
    createdAt: '2026-12-30T23:40:00',
    updatedAt: '2026-12-30T23:41:00',
  },
  {
    id: 'e-elliot',
    title: 'Test week',
    body: 'Made a wall out of it. Sable is already in there helping color-code. It is a lot. It is also the most organized we have ever been.',
    memberId: 'm-elliot',
    tags: ['school', 'vent'],
    createdAt: '2026-12-30T18:05:00',
    updatedAt: '2026-12-30T18:05:00',
  },
];

export function timeAgo(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString();
}
