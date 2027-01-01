// src/preload.js
var { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("AmethystAPI", {
	getSavedVaultPath: () => ipcRenderer.invoke("get-saved-vault-path"),
	selectVaultFolder: () => ipcRenderer.invoke("select-vault-folder"),
	saveVaultPath: (path) => ipcRenderer.invoke("save-vault-path", path),
	loadSystemMetadata: () => ipcRenderer.invoke("load-system-metadata"),
	saveSystemMetadata: (data) => ipcRenderer.invoke("save-system-metadata", data),
	ensureVaultStructure: () => ipcRenderer.invoke("ensure-vault-structure"),
	readMember: (id) => ipcRenderer.invoke("read-member", id),
	writeMember: (member) => ipcRenderer.invoke("write-member", member),
	deleteMember: (id) => ipcRenderer.invoke("delete-member", id),
	listMembers: () => ipcRenderer.invoke("list-members"),
	readEntry: (id) => ipcRenderer.invoke("read-entry", id),
	writeEntry: (entry) => ipcRenderer.invoke("write-entry", entry),
	deleteEntry: (id) => ipcRenderer.invoke("delete-entry", id),
	listEntries: () => ipcRenderer.invoke("list-entries"),
	getNextEntryId: () => ipcRenderer.invoke("get-next-entry-id"),
	getNextMemberId: () => ipcRenderer.invoke("get-next-member-id"),
	getCurrentMemberId: () => ipcRenderer.invoke("get-current-member-id"),
	setCurrentMemberId: (id) => ipcRenderer.invoke("set-current-member-id", id),
	on: (channel, listener) => ipcRenderer.on(channel, listener),
	getRecentVaults: () => ipcRenderer.invoke("get-recent-vaults"),
	recordRecentVault: (path) => ipcRenderer.invoke("record-recent-vault", path),
	validateVault: (path) => ipcRenderer.invoke("validate-vault", path)
});
