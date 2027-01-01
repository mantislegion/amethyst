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

  // Wrapper that persists currentMemberId change to vault (which propagates to VaultContext)
  const setCurrentMemberIdWrapped = async (id: string | undefined): Promise<void> => {
    await setVaultCurrentMemberId(id);
  };

  return (
    <MemberStore.Provider value={{ members, setMembers, currentMemberId: vaultCurrentMemberId, setCurrentMemberId: setCurrentMemberIdWrapped }}>
      {children}
    </MemberStore.Provider>
  );
};