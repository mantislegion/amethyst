export type Page = 'home' | 'journal' | 'members' | 'settings';

export interface Member {
  id: string;
  name: string;
  pronouns: string;
  nicknames: string[];
  emoji: string;
  color: string;
  description: string;
  roles: string[];
  tags: string[];
  birthday: string;
  formationDate: string | null;
  fieldValues: Record<string, string>;
  theme: { accent: string; layout: string };
  source: 'pluralkit' | 'manual';
  status?: 'active' | 'away';
}

export interface JournalEntry {
  id: string;
  title: string;
  body: string;
  memberId: string | undefined;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
