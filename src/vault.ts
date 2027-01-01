import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import started from 'electron-squirrel-startup';
import type { Member, JournalEntry } from './types';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// --- Vault persistence paths ---
const VAULT_CONFIG_FILE = path.join(app.getPath('userData'), 'vault-config.json');

interface VaultConfig {
  vaultPath: string | undefined;
  recentVaults: string[];
  currentMemberId: string | undefined;
}

// Read saved vault config from userData
function readVaultConfig(): VaultConfig {
  try {
    const content = fs.readFileSync(VAULT_CONFIG_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { vaultPath: undefined, recentVaults: [], currentMemberId: undefined };
  }
}

// Save vault config to userData - merges with existing config to preserve recentVaults and currentMemberId
function writeVaultConfig(config: Partial<VaultConfig>): void {
  const existing = readVaultConfig();
  const merged = {
    ...existing,
    ...config,
    recentVaults: config.recentVaults !== undefined ? config.recentVaults : existing.recentVaults,
    currentMemberId: config.currentMemberId !== undefined ? config.currentMemberId : existing.currentMemberId,
  };
  fs.writeFileSync(VAULT_CONFIG_FILE, JSON.stringify(merged, null, 2));
}

const config = readVaultConfig();
let vaultRoot: string | undefined = config.vaultPath;

// Cache for system metadata
let systemCache: { memberCount: number; totalEntries: number; lastModified: string } | null = null;

/**
 * Initialize the vault module with a root folder path.
 * Call this after the user selects their vault folder on first launch.
 */
export function initVault(root: string) {
  vaultRoot = root;
  systemCache = null; // Invalidate cache
}

/**
 * Get the root vault path (set by user via vault folder selection).
 */
export function getVaultRoot(): string | undefined {
  return vaultRoot;
}

/**
 * Save the vault path persistently across launches.
 */
export function saveVaultPath(vaultPath: string | undefined) {
  writeVaultConfig({ vaultPath });
}

/**
 * Load the saved vault path on startup.
 */
export function loadSavedVaultPath(): string | undefined {
  return config.vaultPath;
}

/**
 * Show a native folder picker dialog and return the selected path.
 */
export async function selectVaultFolder(): Promise<string | undefined> {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
    defaultPath: app.getPath('home'),
  });
  return result.canceled ? undefined : result.filePaths[0];
}

// Keys for system.json
const SYSTEM_KEYS = {
  memberCount: 'memberCount',
  totalEntries: 'totalEntries',
  lastModified: 'lastModified',
} as const;

// Root vault path — set by user via vault folder selection
// (vaultRoot initialized above from persisted config)

// Cache for system metadata
// (systemCache initialized above)

// System metadata JSON file
const SYSTEM_JSON_FILE = path.join(app.getPath('userData'), '.amethyst', 'system.json');

// Read system metadata from vault
function readSystemJson(): { memberCount: number; totalEntries: number; lastModified: string } {
  try {
    const content = fs.readFileSync(SYSTEM_JSON_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { memberCount: 0, totalEntries: 0, lastModified: new Date().toISOString() };
  }
}

// Write system metadata to vault
function writeSystemJson(data: { memberCount: number; totalEntries: number; lastModified: string }): void {
  fs.writeFileSync(SYSTEM_JSON_FILE, JSON.stringify(data, null, 2));
}

// Load system metadata from vault
export function loadSystemMetadata(): { memberCount: number; totalEntries: number; lastModified: string } {
  return readSystemJson();
}

// Save system metadata to vault
export function saveSystemMetadata(memberCount: number, totalEntries: number): void {
  writeSystemJson({
    memberCount,
    totalEntries,
    lastModified: new Date().toISOString(),
  });
}

// List member files in the vault
export function listMembers(): string[] {
  if (!vaultRoot) return [];
  const dir = path.join(vaultRoot, '.amethyst', 'members');
  try {
    return fs.readdirSync(dir).filter((f: string) => f.endsWith('.json')).map((f: string) => f.replace('.json', ''));
  } catch {
    return [];
  }
}

// Read all members from the vault
export function readAllMembers(): Member[] {
  if (!vaultRoot) return [];
  const dir = path.join(vaultRoot, '.amethyst', 'members');
  try {
    const files = fs.readdirSync(dir).filter((f: string) => f.endsWith('.json'));
    return files.map((f) => {
      const content = fs.readFileSync(path.join(dir, f), 'utf-8');
      return JSON.parse(content) as Member;
    });
  } catch {
    return [];
  }
}

// Read a member file from the vault
export function readMember(id: string): Member | null {
  if (!vaultRoot) return null;
  const memberPath = path.join(vaultRoot, '.amethyst', 'members', `${id}.json`);
  try {
    const content = fs.readFileSync(memberPath, 'utf-8');
    return JSON.parse(content) as Member;
  } catch {
    return null;
  }
}

// Write a member file to the vault
export function writeMember(member: Member): void {
  if (!vaultRoot) return;
  const memberPath = path.join(vaultRoot, '.amethyst', 'members', `${member.id}.json`);
  fs.writeFileSync(memberPath, JSON.stringify(member, null, 2));
}

// Delete a member file from the vault
export function deleteMember(id: string): void {
  if (!vaultRoot) return;
  const memberPath = path.join(vaultRoot, '.amethyst', 'members', `${id}.json`);
  try {
    fs.unlinkSync(memberPath);
  } catch {
    // Member file doesn't exist, nothing to delete
  }
}

// List entry files in the vault
export function listEntries(): JournalEntry[] {
  if (!vaultRoot) return [];
  const dir = path.join(vaultRoot, '.amethyst', 'entries');
  try {
    const files = fs.readdirSync(dir).filter((f: string) => f.endsWith('.json'));
    const entries: JournalEntry[] = [];
    for (const f of files) {
      const content = fs.readFileSync(path.join(dir, f), 'utf-8');
      entries.push(JSON.parse(content) as JournalEntry);
    }
    return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

// Read an entry file from the vault
export function readEntry(id: string): JournalEntry | null {
  if (!vaultRoot) return null;
  const entryPath = path.join(vaultRoot, '.amethyst', 'entries', `${id}.json`);
  try {
    const content = fs.readFileSync(entryPath, 'utf-8');
    return JSON.parse(content) as JournalEntry;
  } catch {
    return null;
  }
}

// Write an entry file to the vault
export function writeEntry(entry: JournalEntry): void {
  if (!vaultRoot) return;
  const entryPath = path.join(vaultRoot, '.amethyst', 'entries', `${entry.id}.json`);
  fs.writeFileSync(entryPath, JSON.stringify(entry, null, 2));
}

// Delete an entry file from the vault
export function deleteEntry(id: string): void {
  if (!vaultRoot) return;
  const entryPath = path.join(vaultRoot, '.amethyst', 'entries', `${id}.json`);
  try {
    fs.unlinkSync(entryPath);
  } catch {
    // Entry file doesn't exist, nothing to delete
  }
}

// Ensure the vault directory structure exists
export function ensureVaultStructure(): void {
  if (!vaultRoot) return;
  const dirs = [
    path.join(vaultRoot, '.amethyst'),
    path.join(vaultRoot, '.amethyst', 'members'),
    path.join(vaultRoot, '.amethyst', 'attachments'),
    path.join(vaultRoot, '.amethyst', 'entries'),
    path.join(vaultRoot, '.amethyst', 'settings'),
  ];
  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      // Directory may already exist
    }
  }
}

// Get the next entry ID
export function getNextEntryId(): string {
  const entries = listEntries();
  if (entries.length === 0) return 'e-1';

  // Extract numeric suffixes (e-1, e-2, etc.)
  const nums = entries.map((e: any) => {
    const match = e.id.match(/^e-(\d+)$/);
    return match ? parseInt(match[1], 10) : -1;
  });

  const max = Math.max(...nums, -1);
  return `e-${max + 1}`;
}

// Get the next member ID
export function getNextMemberId(): string {
  const members = listMembers();
  if (members.length === 0) return 'm-1';

  // Extract numeric suffixes (m-1, m-2, etc.)
  const nums = members.map((m: any) => {
    const match = m.match(/^m-(\d+)$/);
    return match ? parseInt(match[1], 10) : -1;
  });

  const max = Math.max(...nums, -1);
  return `m-${max + 1}`;
}