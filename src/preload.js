// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

// Expose API to renderer through contextBridge
const { contextBridge, ipcRenderer } = require('electron');

// Use protectApi to guard against malicious manipulation of the electron object
contextBridge.exposeInMainWorld('AmethystAPI', {
  // Vault path management
  getSavedVaultPath: () => ipcRenderer.invoke('get-saved-vault-path'),
  selectVaultFolder: () => ipcRenderer.invoke('select-vault-folder'),
  saveVaultPath: (path) => ipcRenderer.invoke('save-vault-path', path),

  // Vault data operations
  loadSystemMetadata: () => ipcRenderer.invoke('load-system-metadata'),
  saveSystemMetadata: (data) => ipcRenderer.invoke('save-system-metadata', data),
  ensureVaultStructure: () => ipcRenderer.invoke('ensure-vault-structure'),
  readMember: (id) => ipcRenderer.invoke('read-member', id),
  writeMember: (member) => ipcRenderer.invoke('write-member', member),
  deleteMember: (id) => ipcRenderer.invoke('delete-member', id),
  listMembers: () => ipcRenderer.invoke('list-members'),
  readEntry: (id) => ipcRenderer.invoke('read-entry', id),
  writeEntry: (entry) => ipcRenderer.invoke('write-entry', entry),
  deleteEntry: (id) => ipcRenderer.invoke('delete-entry', id),
  listEntries: () => ipcRenderer.invoke('list-entries'),
  getNextEntryId: () => ipcRenderer.invoke('get-next-entry-id'),
  getNextMemberId: () => ipcRenderer.invoke('get-next-member-id'),

  // System info
  getCurrentMemberId: () => ipcRenderer.invoke('get-current-member-id'),
  setCurrentMemberId: (id) => ipcRenderer.invoke('set-current-member-id', id),

  // IPC communication
  on: (channel, listener) => ipcRenderer.on(channel, listener),

  // Recent vaults (QOL improvement 1.2)
  getRecentVaults: () => ipcRenderer.invoke('get-recent-vaults'),
  recordRecentVault: (path) => ipcRenderer.invoke('record-recent-vault', path),

  // Vault validation (QOL improvement 6.1)
  validateVault: (path) => ipcRenderer.invoke('validate-vault', path),
});