import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Member, JournalEntry } from '../types';

interface VaultContextValue {
  vaultPath: string | undefined;
  setVaultPath: (path: string) => void;
  systemMetadata: { memberCount: number; totalEntries: number; lastModified: string };
  loadingSystem: boolean;
  loading: boolean;
  members: Member[];
  loadingMembers: boolean;
  setCurrentMemberId: (id: string | undefined) => void;
  currentMemberId: string | undefined;
  readMember: (id: string) => Promise<Member | null>;
  writeMember: (member: Member) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  listMembers: () => Promise<string[]>;
  // Entry management
  entries: JournalEntry[];
  loadingEntries: boolean;
  listEntries: () => Promise<JournalEntry[]>;
  readEntry: (id: string) => Promise<JournalEntry | null>;
  writeEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  getNextEntryId: () => Promise<string>;
  getNextMemberId: () => Promise<string>;
}

const VaultContext = createContext<VaultContextValue | undefined>(undefined);

export const useVault = () => {
  return useContext(VaultContext)!;
};

export const VaultProvider = ({ children }: { children: React.ReactNode }) => {
  const [vaultPath, setVaultPath] = useState<string | undefined>(undefined);
  const [systemMetadata, setSystemMetadata] = useState<{
    memberCount: number;
    totalEntries: number;
    lastModified: string;
  }>({
    memberCount: 0,
    totalEntries: 0,
    lastModified: new Date().toISOString(),
  });
  const [loadingSystem, setLoadingSystem] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMemberId, setCurrentMemberId] = useState<string | undefined>(undefined);

  // Journal entries state
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  // Load saved vault path on initial mount
  useEffect(() => {
    const loadSavedPath = async () => {
      try {
        const api = (window as any).AmethystAPI;
        if (api && api.getSavedVaultPath) {
          const savedPath = await api.getSavedVaultPath();
          if (savedPath) {
            setVaultPath(savedPath);
          }
        }
      } catch (err) {
        console.error('Failed to load saved vault path:', err);
      }
    };
    loadSavedPath();
  }, []);

  // Set vault path and persist it
  const setVaultPathAndSave = async (path: string) => {
    setVaultPath(path);
    try {
      const api = (window as any).AmethystAPI;
      if (api && api.saveVaultPath) {
        await api.saveVaultPath(path);
      }
    } catch (err) {
      console.error('Failed to save vault path:', err);
    }
  };

  // Initialize vault and load data when vault path is set
  useEffect(() => {
    if (!vaultPath) {
      // No vault path - show vault selection UI
      setSystemMetadata({
        memberCount: 0,
        totalEntries: 0,
        lastModified: new Date().toISOString(),
      });
      setMembers([]);
      setLoadingSystem(false);
      setLoadingMembers(false);
      setLoadingEntries(false);
      return;
    }

    const loadData = async () => {
      // Ensure vault structure exists
      try {
        const api = (window as any).AmethystAPI;
        if (api && api.ensureVaultStructure) {
          await api.ensureVaultStructure();
        }
      } catch (err) {
        console.error('Failed to ensure vault structure:', err);
      }

      // Load system metadata
      try {
        const api = (window as any).AmethystAPI;
        if (api && api.loadSystemMetadata) {
          const meta = await api.loadSystemMetadata();
          setSystemMetadata(meta);
        }
      } catch (err) {
        console.error('Failed to load system metadata:', err);
        setSystemMetadata({
          memberCount: 0,
          totalEntries: 0,
          lastModified: new Date().toISOString(),
        });
      }

      // Load members from vault
      try {
        const api = (window as any).AmethystAPI;
        const loadedMembers: Member[] = [];
        if (api && api.listMembers) {
          const memberIds = await api.listMembers();
          for (const id of memberIds) {
            if (api.readMember) {
              const member = await api.readMember(id);
              if (member) loadedMembers.push(member);
            }
          }
        }
        setMembers(loadedMembers);

        // Restore persisted currentMemberId, or fallback to first member
        let restoredMemberId = undefined;
        if (api && api.getCurrentMemberId) {
          restoredMemberId = await api.getCurrentMemberId();
        }
        const validMemberId = loadedMembers.find(m => m.id === restoredMemberId)
          ? restoredMemberId
          : loadedMembers[0]?.id;
        setCurrentMemberId(validMemberId);
      } catch (err) {
        console.error('Failed to load members:', err);
        setMembers([]);
      }

      // Load journal entries
      try {
        const api = (window as any).AmethystAPI;
        if (api && api.listEntries) {
          const loadedEntries = await api.listEntries();
          setEntries(loadedEntries);
        }
      } catch (err) {
        console.error('Failed to load entries:', err);
        setEntries([]);
      }

      setLoadingSystem(false);
      setLoadingMembers(false);
      setLoadingEntries(false);
    };

    loadData();
  }, [vaultPath]);

  // Update system metadata when members change
  useEffect(() => {
    const saveMeta = async () => {
      if (vaultPath) {
        try {
          const memberCount = members.filter((m) => m.status !== 'away').length;
          const totalEntries = entries.length;
          await window.AmethystAPI.saveSystemMetadata({
            memberCount,
            totalEntries,
            lastModified: new Date().toISOString(),
          });
        } catch (err) {
          console.error('Failed to save system metadata:', err);
        }
      }
    };

    const timer = setTimeout(saveMeta, 1000);
    return () => clearTimeout(timer);
  }, [members, entries, vaultPath]);

  // Helper functions for entries
  const listEntriesWrapper = async (): Promise<JournalEntry[]> => {
    if (!vaultPath) return [];
    try {
      return await window.AmethystAPI.listEntries();
    } catch (err) {
      console.error('Failed to list entries:', err);
      return [];
    }
  };

  const readEntryWrapper = async (id: string): Promise<JournalEntry | null> => {
    if (!vaultPath) return null;
    try {
      return await window.AmethystAPI.readEntry(id);
    } catch (err) {
      console.error('Failed to read entry:', err);
      return null;
    }
  };

  const writeEntryWrapper = async (entry: JournalEntry): Promise<void> => {
    if (!vaultPath) return;
    try {
      await window.AmethystAPI.writeEntry(entry);
      // Update local state
      setEntries((prev) => {
        const existing = prev.find((e) => e.id === entry.id);
        if (existing) {
          return prev.map((e) => e.id === entry.id ? entry : e);
        }
        return [entry, ...prev];
      });
    } catch (err) {
      console.error('Failed to write entry:', err);
    }
  };

  const deleteEntryWrapper = async (id: string): Promise<void> => {
    if (!vaultPath) return;
    try {
      await window.AmethystAPI.deleteEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error('Failed to delete entry:', err);
    }
  };

  const getNextEntryIdWrapper = async (): Promise<string> => {
    if (!vaultPath) return 'e-1';
    try {
      return await window.AmethystAPI.getNextEntryId();
    } catch (err) {
      console.error('Failed to get next entry ID:', err);
      return 'e-1';
    }
  };

  // Helper functions for members
  const readMemberWrapper = async (id: string): Promise<Member | null> => {
    if (!vaultPath) return null;
    try {
      return await window.AmethystAPI.readMember(id);
    } catch (err) {
      console.error('Failed to read member:', err);
      return null;
    }
  };

  const writeMemberWrapper = async (member: Member): Promise<void> => {
    if (!vaultPath) return;
    try {
      await window.AmethystAPI.writeMember(member);
      // Update local state
      setMembers((prev) => {
        const existing = prev.find((m) => m.id === member.id);
        if (existing) {
          return prev.map((m) => m.id === member.id ? member : m);
        }
        return [member, ...prev];
      });
    } catch (err) {
      console.error('Failed to write member:', err);
    }
  };

  const deleteMemberWrapper = async (id: string): Promise<void> => {
    if (!vaultPath) return;
    try {
      await window.AmethystAPI.deleteMember(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Failed to delete member:', err);
    }
  };

  const listMembersWrapper = async (): Promise<string[]> => {
    if (!vaultPath) return [];
    try {
      return await window.AmethystAPI.listMembers();
    } catch (err) {
      console.error('Failed to list members:', err);
      return [];
    }
  };

  const getNextMemberIdWrapper = async (): Promise<string> => {
    if (!vaultPath) return 'm-1';
    try {
      return await window.AmethystAPI.getNextMemberId();
    } catch (err) {
      console.error('Failed to get next member ID:', err);
      return 'm-1';
    }
  };

  // Set current member ID with persistence
  const setCurrentMemberIdWithPersistence = async (id: string | undefined) => {
    setCurrentMemberId(id);
    try {
      const api = (window as any).AmethystAPI;
      if (api && api.setCurrentMemberId && vaultPath) {
        await api.setCurrentMemberId(id);
      }
    } catch (err) {
      console.error('Failed to persist current member ID:', err);
    }
  };

  return (
    <VaultContext.Provider value={{
      vaultPath,
      setVaultPath: setVaultPathAndSave,
      systemMetadata,
      loadingSystem,
      loading: loadingSystem || loadingMembers || loadingEntries,
      members,
      loadingMembers,
      setCurrentMemberId: setCurrentMemberIdWithPersistence,
      currentMemberId,
      readMember: readMemberWrapper,
      writeMember: writeMemberWrapper,
      deleteMember: deleteMemberWrapper,
      listMembers: listMembersWrapper,
      getNextMemberId: getNextMemberIdWrapper,
      entries,
      loadingEntries,
      listEntries: listEntriesWrapper,
      readEntry: readEntryWrapper,
      writeEntry: writeEntryWrapper,
      deleteEntry: deleteEntryWrapper,
      getNextEntryId: getNextEntryIdWrapper,
    }}>
      {children}
    </VaultContext.Provider>
  );
};