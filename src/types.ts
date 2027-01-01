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

export interface SystemMetadata {
  memberCount: number;
  totalEntries: number;
  lastModified: string;
}

/** The bridge exposed by src/preload.js via contextBridge. */
export interface AmethystAPI {
  getSavedVaultPath(): Promise<string | undefined>;
  selectVaultFolder(): Promise<string | undefined>;
  saveVaultPath(path: string | undefined): Promise<void>;

  loadSystemMetadata(): Promise<SystemMetadata>;
  saveSystemMetadata(data: SystemMetadata): Promise<void>;
  ensureVaultStructure(): Promise<void>;

  readMember(id: string): Promise<Member | null>;
  writeMember(member: Member): Promise<void>;
  deleteMember(id: string): Promise<void>;
  listMembers(): Promise<string[]>;
  getNextMemberId(): Promise<string>;

  readEntry(id: string): Promise<JournalEntry | null>;
  writeEntry(entry: JournalEntry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  listEntries(): Promise<JournalEntry[]>;
  getNextEntryId(): Promise<string>;

  getCurrentMemberId(): Promise<string | undefined>;
  setCurrentMemberId(id: string | undefined): Promise<void>;

  getRecentVaults(): Promise<string[]>;
  recordRecentVault(path: string): Promise<void>;
  validateVault(path: string): Promise<{ valid: boolean; error?: string; isExisting?: boolean }>;
}

declare global {
  interface Window {
    /** Undefined if the preload script failed to load. */
    AmethystAPI?: AmethystAPI;
  }
}
