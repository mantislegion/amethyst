import React from 'react';
import { useVault } from '../context/VaultContext';

/**
 * Members now live in VaultProvider, which re-reads them from disk after every
 * write. This hook exposes the same shape the sidebar and subcomponents use.
 * Previously this store copied the member list once at mount, so the sidebar
 * never showed members that loaded later.
 */
export const useMemberStore = () => {
  const { members, currentMemberId, setCurrentMemberId } = useVault();
  return { members, currentMemberId, setCurrentMemberId };
};

/** Kept so renderer.js doesn't need to change. It no longer holds state. */
export const MemberProvider = ({ children }: { children: React.ReactNode }) => <>{children}</>;
