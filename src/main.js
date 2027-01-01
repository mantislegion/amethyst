import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// Vault persistence
const VAULT_CONFIG_FILE = path.join(app.getPath('userData'), 'vault-config.json');

function readVaultConfig() {
  try {
    const content = fs.readFileSync(VAULT_CONFIG_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { vaultPath: undefined, recentVaults: [] };
  }
}

function writeVaultConfig(config) {
  const existing = readVaultConfig();
  const merged = {
    ...existing,
    ...config,
    recentVaults: config.recentVaults !== undefined ? config.recentVaults : existing.recentVaults,
    currentMemberId: config.currentMemberId !== undefined ? config.currentMemberId : existing.currentMemberId,
  };
  fs.writeFileSync(VAULT_CONFIG_FILE, JSON.stringify(merged, null, 2));
}

function getRecentVaults() {
  const config = readVaultConfig();
  return config.recentVaults || [];
}

function recordRecentVault(vaultPath) {
  const config = readVaultConfig();
  const recentVaults = config.recentVaults || [];

  // Remove if already present (de-duplicate)
  const filtered = recentVaults.filter((p) => p !== vaultPath);

  // Prepend new path and cap at 5
  config.recentVaults = [vaultPath, ...filtered].slice(0, 5);
  writeVaultConfig(config);
}

const savedConfig = readVaultConfig();
let vaultRoot = savedConfig.vaultPath;

// --- IPC handlers for vault operations ---

ipcMain.handle('get-saved-vault-path', () => {
  return vaultRoot;
});

ipcMain.handle('select-vault-folder', async (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window) {
    console.error('No BrowserWindow found for select-vault-folder IPC');
    return undefined;
  }
  const result = await dialog.showOpenDialog(window, {
    properties: ['openDirectory'],
    defaultPath: app.getPath('home'),
    title: 'Select Amethyst Vault Folder',
    buttonLabel: 'Select Folder',
  });
  if (result.canceled) {
    return undefined;
  }
  const selectedPath = result.filePaths[0];
  console.log('Selected vault folder:', selectedPath);
  return selectedPath;
});

ipcMain.handle('save-vault-path', async (_, vaultPath) => {
  vaultRoot = vaultPath;
  writeVaultConfig({ vaultPath });
});

ipcMain.handle('load-system-metadata', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  try {
    const systemPath = `${vaultRoot}/.amethyst/system.json`;
    const content = fs.readFileSync(systemPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return {
      memberCount: 0,
      totalEntries: 0,
      lastModified: new Date().toISOString(),
    };
  }
});

ipcMain.handle('save-system-metadata', async (_, data) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const systemPath = `${vaultRoot}/.amethyst/system.json`;
  fs.writeFileSync(systemPath, JSON.stringify(data, null, 2));
});

ipcMain.handle('ensure-vault-structure', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const dirs = [
    `${vaultRoot}/.amethyst`,
    `${vaultRoot}/.amethyst/members`,
    `${vaultRoot}/.amethyst/attachments`,
    `${vaultRoot}/.amethyst/entries`,
    `${vaultRoot}/.amethyst/settings`,
  ];

  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      // Directory may already exist
    }
  }
});

ipcMain.handle('read-member', async (_, id) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const memberPath = `${vaultRoot}/.amethyst/members/${id}.json`;
  try {
    const content = fs.readFileSync(memberPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
});

ipcMain.handle('write-member', async (_, member) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const memberPath = `${vaultRoot}/.amethyst/members/${member.id}.json`;
  fs.writeFileSync(memberPath, JSON.stringify(member, null, 2));
});

ipcMain.handle('delete-member', async (_, id) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const memberPath = `${vaultRoot}/.amethyst/members/${id}.json`;
  try {
    fs.unlinkSync(memberPath);
  } catch {
    // Member file doesn't exist, nothing to delete
  }
});

ipcMain.handle('list-members', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const dir = `${vaultRoot}/.amethyst/members`;
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
  } catch {
    return [];
  }
});

ipcMain.handle('read-entry', async (_, id) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const entryPath = `${vaultRoot}/.amethyst/entries/${id}.json`;
  try {
    const content = fs.readFileSync(entryPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
});

ipcMain.handle('write-entry', async (_, entry) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const entryPath = `${vaultRoot}/.amethyst/entries/${entry.id}.json`;
  fs.writeFileSync(entryPath, JSON.stringify(entry, null, 2));
});

ipcMain.handle('delete-entry', async (_, id) => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const entryPath = `${vaultRoot}/.amethyst/entries/${id}.json`;
  try {
    fs.unlinkSync(entryPath);
  } catch {
    // Entry file doesn't exist, nothing to delete
  }
});

ipcMain.handle('list-entries', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const dir = `${vaultRoot}/.amethyst/entries`;
  try {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
    const entries = [];

    for (const f of files) {
      const content = fs.readFileSync(`${dir}/${f}`, 'utf-8');
      entries.push(JSON.parse(content));
    }

    // Sort by createdAt descending (most recent first)
    return entries.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
});

ipcMain.handle('get-next-entry-id', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const entriesPath = `${vaultRoot}/.amethyst/entries`;
  try {
    const files = fs.readdirSync(entriesPath).filter((f) => f.endsWith('.json'));
    if (files.length === 0) return 'e-1';

    const nums = files.map((f) => {
      const id = f.replace('.json', '');
      const match = id.match(/^e-(\d+)$/);
      return match ? parseInt(match[1], 10) : -1;
    });

    const max = Math.max(...nums, -1);
    return `e-${max + 1}`;
  } catch {
    return 'e-1';
  }
});

ipcMain.handle('get-next-member-id', async () => {
  if (!vaultRoot) throw new Error('Vault root not initialized');

  const membersPath = `${vaultRoot}/.amethyst/members`;
  try {
    const files = fs.readdirSync(membersPath).filter((f) => f.endsWith('.json'));
    if (files.length === 0) return 'm-1';

    const nums = files.map((f) => {
      const id = f.replace('.json', '');
      const match = id.match(/^m-(\d+)$/);
      return match ? parseInt(match[1], 10) : -1;
    });

    const max = Math.max(...nums, -1);
    return `m-${max + 1}`;
  } catch {
    return 'm-1';
  }
});

ipcMain.handle('get-current-member-id', async () => {
  if (!vaultRoot) return undefined;
  const config = readVaultConfig();
  return config.currentMemberId;
});

ipcMain.handle('set-current-member-id', async (_, id) => {
  if (!vaultRoot) return;
  const config = readVaultConfig();
  config.currentMemberId = id;
  writeVaultConfig(config);
});

// --- IPC handlers for recent vaults (QOL improvement 1.2) ---

ipcMain.handle('get-recent-vaults', async () => {
  return getRecentVaults();
});

ipcMain.handle('record-recent-vault', async (_, vaultPath) => {
  recordRecentVault(vaultPath);
});

// --- IPC handler for vault validation (QOL improvement 6.1) ---

ipcMain.handle('validate-vault', async (_, vaultPath) => {
  // Check if path exists
  let exists;
  try {
    exists = fs.existsSync(vaultPath);
  } catch {
    return { valid: false, error: 'Unable to access path' };
  }

  if (!exists) {
    return { valid: false, error: 'Path does not exist', isExisting: false };
  }

  // Check if it's a directory
  let isDirectory;
  try {
    const stats = fs.statSync(vaultPath);
    isDirectory = stats.isDirectory();
  } catch {
    return { valid: false, error: 'Unable to access path' };
  }

  if (!isDirectory) {
    return { valid: false, error: 'Path is not a directory', isExisting: false };
  }

  // Check if directory is empty or has valid vault structure
  let files;
  try {
    files = fs.readdirSync(vaultPath);
  } catch {
    return { valid: false, error: 'Unable to read directory' };
  }

  // Check if empty (fresh vault)
  if (files.length === 0) {
    return { valid: true, isExisting: false };
  }

  // Check for vault structure (.amethyst/members directory)
  const hasVaultStructure = fs.existsSync(path.join(vaultPath, '.amethyst', 'members'));

  if (hasVaultStructure) {
    return { valid: true, isExisting: true };
  }

  // Has files but no vault structure
  return {
    valid: false,
    error: 'Path contains files but is not a valid vault (missing .amethyst/members directory)',
    isExisting: true,
  };
});

// Create the browser window
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '.vite', 'build', 'preload.cjs'),
    },
  });

  // In development, load from the vite dev server
  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:1420');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  // Open DevTools in development
  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.