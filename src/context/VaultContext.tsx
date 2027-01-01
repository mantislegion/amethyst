import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { JournalEntry, Member, SystemMetadata } from '../types';

export interface VaultContextValue {
  // Vault selection
  vaultPath: string | undefined;
  /** True until we've checked for a previously opened vault on startup. */
  initializing: boolean;
  /** True while the native folder dialog is open. */
  picking: boolean;
  /** Human-readable reason the last vault pick failed, if any. */
  pickerError: string | undefined;
  /** Opens the native folder dialog. Resolves true if a vault was opened. */
  selectVaultFolder: () => Promise<boolean>;
  clearVault: () => Promise<void>;

  // System
  systemMetadata: SystemMetadata;

  // Members
  members: Member[];
  loadingMembers: boolean;
  currentMemberId: string | undefined;
  setCurrentMemberId: (id: string | undefined) => Promise<void>;
  readMember: (id: string) => Promise<Member | null>;
  writeMember: (member: Member) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  listMembers: () => Promise<string[]>;
  getNextMemberId: () => Promise<string>;

  // Journal entries
  entries: JournalEntry[];
  loadingEntries: boolean;
  loading: boolean;
  listEntries: () => Promise<JournalEntry[]>;
  readEntry: (id: string) => Promise<JournalEntry | null>;
  writeEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  getNextEntryId: () => Promise<string>;
}

const VaultContext = createContext<VaultContextValue | undefined>(undefined);

export const useVault = () => {
  return useContext(VaultContext)!;
};

const NO_BRIDGE_MESSAGE =
  'Amethyst could not reach its storage layer, so the vault picker is unavailable. ' +
  'Quit and reopen the app. If this keeps happening, the preload script is missing from the build.';

const emptySystemMetadata = (): SystemMetadata => ({
  memberCount: 0,
  totalEntries: 0,
  lastModified: new Date().toISOString(),
});

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Throws a readable error instead of crashing on an undefined bridge. */
function requireApi() {
  const api = window.AmethystAPI;
  if (!api) throw new Error(NO_BRIDGE_MESSAGE);
  return api;
}

export const VaultProvider = ({ children }: { children: React.ReactNode }) => {
  const [initializing, setInitializing] = useState(true);
  const [vaultPath, setVaultPathState] = useState<string | undefined>(undefined);
  const [picking, setPicking] = useState(false);
  const [pickerError, setPickerError] = useState<string | undefined>(undefined);

  const [systemMetadata, setSystemMetadata] = useState<SystemMetadata>(emptySystemMetadata);

  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [currentMemberId, setCurrentMemberIdState] = useState<string | undefined>(undefined);

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // Re-read members from disk. Used after every write so state can't drift.
  const refreshMembers = useCallback(async (): Promise<Member[]> => {
    const api = requireApi();
    const ids = await api.listMembers();
    const loaded: Member[] = [];
    for (const id of ids) {
      const member = await api.readMember(id);
      if (member) loaded.push(member);
    }
    loaded.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    setMembers(loaded);
    return loaded;
  }, []);

  const refreshEntries = useCallback(async (): Promise<JournalEntry[]> => {
    const loaded = await requireApi().listEntries();
    setEntries(loaded);
    return loaded;
  }, []);

  // On startup, restore the previously opened vault if there is one.
  useEffect(() => {
    let cancelled = false;
    const restore = async () => {
      try {
        const saved = await window.AmethystAPI?.getSavedVaultPath();
        if (!cancelled && saved) setVaultPathState(saved);
      } catch (err) {
        console.error('Failed to read saved vault path:', err);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load everything from the vault whenever the vault changes.
  useEffect(() => {
    if (!vaultPath) {
      setMembers([]);
      setEntries([]);
      setCurrentMemberIdState(undefined);
      setSystemMetadata(emptySystemMetadata());
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoadingMembers(true);
      setLoadingEntries(true);

      const api = window.AmethystAPI;
      if (!api) {
        console.error(NO_BRIDGE_MESSAGE);
        setLoadingMembers(false);
        setLoadingEntries(false);
        return;
      }

      try {
        await api.ensureVaultStructure();
      } catch (err) {
        console.error('Failed to create vault folders:', err);
      }

      try {
        const meta = await api.loadSystemMetadata();
        if (!cancelled) setSystemMetadata(meta);
      } catch (err) {
        console.error('Failed to load system metadata:', err);
      }

      let loadedMembers: Member[] = [];
      try {
        loadedMembers = await refreshMembers();
      } catch (err) {
        console.error('Failed to load members:', err);
      }

      try {
        const saved = await api.getCurrentMemberId();
        if (!cancelled) {
          setCurrentMemberIdState(
            loadedMembers.some((m) => m.id === saved) ? saved : loadedMembers[0]?.id
          );
        }
      } catch (err) {
        console.error('Failed to restore current member:', err);
      }

      try {
        await refreshEntries();
      } catch (err) {
        console.error('Failed to load entries:', err);
      }

      if (!cancelled) {
        setLoadingMembers(false);
        setLoadingEntries(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [vaultPath, refreshMembers, refreshEntries]);

  // Keep system.json in sync, debounced. Skipped while loading so that a
  // partial load can never overwrite the real counts on disk with zeros.
  useEffect(() => {
    if (!vaultPath || loadingMembers || loadingEntries) return;
    const timer = window.setTimeout(() => {
      const meta: SystemMetadata = {
        memberCount: members.filter((m) => m.status !== 'away').length,
        totalEntries: entries.length,
        lastModified: new Date().toISOString(),
      };
      window.AmethystAPI?.saveSystemMetadata(meta)
        .then(() => setSystemMetadata(meta))
        .catch((err) => console.error('Failed to save system metadata:', err));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [members, entries, vaultPath, loadingMembers, loadingEntries]);

  // ---- Vault selection ----

  const selectVaultFolder = useCallback(async (): Promise<boolean> => {
    const api = window.AmethystAPI;
    if (!api) {
      setPickerError(NO_BRIDGE_MESSAGE);
      return false;
    }

    setPickerError(undefined);
    setPicking(true);
    try {
      const picked = await api.selectVaultFolder();
      if (!picked) return false; // user cancelled the dialog

      // Persist before switching state, so the main process already has the
      // new root when the effect above starts loading.
      await api.saveVaultPath(picked);
      setVaultPathState(picked);
      return true;
    } catch (err) {
      console.error('Failed to open vault folder:', err);
      setPickerError(`Amethyst couldn't open that folder. ${errorText(err)}`);
      return false;
    } finally {
      setPicking(false);
    }
  }, []);

  const clearVault = useCallback(async () => {
    try {
      await window.AmethystAPI?.saveVaultPath(undefined);
    } catch (err) {
      console.error('Failed to clear saved vault path:', err);
    }
    setVaultPathState(undefined);
  }, []);

  // ---- Members ----

  const setCurrentMemberId = useCallback(async (id: string | undefined) => {
    setCurrentMemberIdState(id);
    try {
      await window.AmethystAPI?.setCurrentMemberId(id);
    } catch (err) {
      console.error('Failed to persist current member:', err);
    }
  }, []);

  const readMember = useCallback(async (id: string) => {
    try {
      return await requireApi().readMember(id);
    } catch (err) {
      console.error('Failed to read member:', err);
      return null;
    }
  }, []);

  const writeMember = useCallback(
    async (member: Member) => {
      await requireApi().writeMember(member);
      await refreshMembers();
    },
    [refreshMembers]
  );

  const deleteMember = useCallback(
    async (id: string) => {
      await requireApi().deleteMember(id);
      await refreshMembers();
      if (currentMemberId === id) await setCurrentMemberId(undefined);
    },
    [refreshMembers, currentMemberId, setCurrentMemberId]
  );

  const listMembers = useCallback(async () => requireApi().listMembers(), []);
  const getNextMemberId = useCallback(async () => requireApi().getNextMemberId(), []);

  // ---- Journal entries ----

  const listEntries = useCallback(async () => refreshEntries(), [refreshEntries]);

  const readEntry = useCallback(async (id: string) => {
    try {
      return await requireApi().readEntry(id);
    } catch (err) {
      console.error('Failed to read entry:', err);
      return null;
    }
  }, []);

  const writeEntry = useCallback(
    async (entry: JournalEntry) => {
      await requireApi().writeEntry(entry);
      await refreshEntries();
    },
    [refreshEntries]
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      await requireApi().deleteEntry(id);
      await refreshEntries();
    },
    [refreshEntries]
  );

  const getNextEntryId = useCallback(async () => requireApi().getNextEntryId(), []);

  const value: VaultContextValue = {
    vaultPath,
    initializing,
    picking,
    pickerError,
    selectVaultFolder,
    clearVault,
    systemMetadata,
    members,
    loadingMembers,
    currentMemberId,
    setCurrentMemberId,
    readMember,
    writeMember,
    deleteMember,
    listMembers,
    getNextMemberId,
    entries,
    loadingEntries,
    loading: loadingMembers || loadingEntries,
    listEntries,
    readEntry,
    writeEntry,
    deleteEntry,
    getNextEntryId,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
};
