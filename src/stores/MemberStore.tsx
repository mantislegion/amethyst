import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Member } from '../types';
import { useVault } from '../context/VaultContext';

interface MemberStoreValue {
  members: Member[];
  setMembers: (members: Member[]) => void;
  currentMemberId: string | undefined;
  setCurrentMemberId: (id: string | undefined) => Promise<void>;
}

const MemberStore = createContext<MemberStoreValue | undefined>(undefined);

export const useMemberStore = () => {
  return useContext(MemberStore)!;
};

export const MemberProvider = ({ children }: { children: React.ReactNode }) => {
  const { members: vaultMembers, setCurrentMemberId: setVaultCurrentMemberId, currentMemberId: vaultCurrentMemberId } = useVault();

  // Use vault members if available, otherwise fall back to empty (will show loading state)
  const [members, setMembers] = useState<Member[]>(vaultMembers || []);

  // Track currentMemberId in local state
  const [currentMemberId, setCurrentMemberIdState] = useState<string | undefined>(vaultCurrentMemberId);

  // Sync members and currentMemberId from vault when they change
  useEffect(() => {
    if (vaultMembers && vaultMembers.length >= 0) {
      setMembers(vaultMembers);
    }
    if (vaultCurrentMemberId !== undefined && vaultCurrentMemberId !== currentMemberId) {
      setCurrentMemberIdState(vaultCurrentMemberId);
    }
  }, [vaultMembers, vaultCurrentMemberId, currentMemberId]);

  // Wrapper that syncs to both local state and vault (which persists via IPC)
  const setCurrentMemberIdWrapped = async (id: string | undefined): Promise<void> => {
    setCurrentMemberIdState(id);
    await setVaultCurrentMemberId(id);
  };

  return (
    <MemberStore.Provider value={{ members, setMembers, currentMemberId, setCurrentMemberId: setCurrentMemberIdWrapped }}>
      {children}
    </MemberStore.Provider>
  );
};