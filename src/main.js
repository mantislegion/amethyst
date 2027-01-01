import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import started from 'electron-squirrel-startup';

// Injected at build time by @electron-forge/plugin-vite. Declared here so the
// file reads clearly; the typeof guards keep it working if they're missing.
/* global MAIN_WINDOW_VITE_DEV_SERVER_URL, MAIN_WINDOW_VITE_NAME */

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const MAX_RECENT_VAULTS = 5;

// Member and entry ids come from the renderer and become file names, so only
// allow plain tokens. This blocks path traversal such as "../../something".
const SAFE_ID = /^[A-Za-z0-9_-]{1,80}$/;

// ---------------------------------------------------------------------------
// App config (vault path, recent vaults, current member). Stored in userData,
// never inside the vault folder itself.
// ---------------------------------------------------------------------------

const VAULT_CONFIG_FILE = path.join(app.getPath('userData'), 'vault-config.json');

function readVaultConfig() {
  try {
    return JSON.parse(fs.readFileSync(VAULT_CONFIG_FILE, 'utf-8'));
  } catch {
    return { vaultPath: undefined, recentVaults: [], currentMemberId: undefined };
  }
}

// Shallow merge. Passing `undefined` for a key removes it from the file.
function writeVaultConfig(partial) {
  const merged = { ...readVaultConfig(), ...partial };
  fs.mkdirSync(path.dirname(VAULT_CONFIG_FILE), { recursive: true });
  fs.writeFileSync(VAULT_CONFIG_FILE, JSON.stringify(merged, null, 2));
}

function rememberRecentVault(vaultPath) {
  const { recentVaults } = readVaultConfig();
  const others = (recentVaults || []).filter((p) => p !== vaultPath);
  writeVaultConfig({ recentVaults: [vaultPath, ...others].slice(0, MAX_RECENT_VAULTS) });
}

/** Returns the path if it is an existing directory, otherwise undefined. */
function existingDirectory(candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0) return undefined;
  try {
    return fs.statSync(candidate).isDirectory() ? candidate : undefined;
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Vault helpers
// ---------------------------------------------------------------------------

// If the saved vault was moved or deleted, start with no vault rather than
// letting mkdir silently recreate the folder at the old location.
let vaultRoot = existingDirectory(readVaultConfig().vaultPath);

function requireVaultRoot() {
  if (!vaultRoot) throw new Error('No vault is open.');
  return vaultRoot;
}

function amethystPath(...segments) {
  return path.join(requireVaultRoot(), '.amethyst', ...segments);
}

function assertSafeId(id) {
  if (typeof id !== 'string' || !SAFE_ID.test(id)) {
    throw new Error(`Invalid id: ${String(id)}`);
  }
  return id;
}

function listJsonIds(dir) {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.slice(0, -'.json'.length))
      .filter((id) => SAFE_ID.test(id));
  } catch {
    return [];
  }
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

function nextSequentialId(prefix, ids) {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  let max = 0;
  for (const id of ids) {
    const match = pattern.exec(id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `${prefix}-${max + 1}`;
}

function defaultSystemMetadata() {
  return { memberCount: 0, totalEntries: 0, lastModified: new Date().toISOString() };
}

// ---------------------------------------------------------------------------
// IPC: vault selection
// ---------------------------------------------------------------------------

ipcMain.handle('get-saved-vault-path', () => vaultRoot);

ipcMain.handle('select-vault-folder', async (event) => {
  const parent = BrowserWindow.fromWebContents(event.sender) ?? undefined;
  const options = {
    title: 'Select Amethyst Vault Folder',
    buttonLabel: 'Select Folder',
    properties: ['openDirectory', 'createDirectory'],
    defaultPath: vaultRoot ?? app.getPath('home'),
  };
  const result = parent
    ? await dialog.showOpenDialog(parent, options)
    : await dialog.showOpenDialog(options);
  if (result.canceled || result.filePaths.length === 0) return undefined;
  return result.filePaths[0];
});

ipcMain.handle('save-vault-path', async (_, vaultPath) => {
  if (vaultPath === undefined || vaultPath === null) {
    vaultRoot = undefined;
    writeVaultConfig({ vaultPath: undefined, currentMemberId: undefined });
    return;
  }

  const dir = existingDirectory(vaultPath);
  if (!dir) throw new Error('That folder does not exist.');

  const previous = readVaultConfig().vaultPath;
  vaultRoot = dir;
  rememberRecentVault(dir);
  // A different vault should not inherit the previous vault's "viewing as" member.
  writeVaultConfig({
    vaultPath: dir,
    ...(previous === dir ? {} : { currentMemberId: undefined }),
  });
});

// ---------------------------------------------------------------------------
// IPC: system metadata and folder structure
// ---------------------------------------------------------------------------

ipcMain.handle('load-system-metadata', () => {
  return readJson(amethystPath('system.json')) ?? defaultSystemMetadata();
});

ipcMain.handle('save-system-metadata', (_, data) => {
  fs.writeFileSync(amethystPath('system.json'), JSON.stringify(data, null, 2));
});

ipcMain.handle('ensure-vault-structure', () => {
  for (const dir of ['members', 'attachments', 'entries', 'settings']) {
    fs.mkdirSync(amethystPath(dir), { recursive: true });
  }
});

// ---------------------------------------------------------------------------
// IPC: members
// ---------------------------------------------------------------------------

ipcMain.handle('read-member', (_, id) => {
  return readJson(amethystPath('members', `${assertSafeId(id)}.json`));
});

ipcMain.handle('write-member', (_, member) => {
  const id = assertSafeId(member?.id);
  fs.mkdirSync(amethystPath('members'), { recursive: true });
  fs.writeFileSync(amethystPath('members', `${id}.json`), JSON.stringify(member, null, 2));
});

ipcMain.handle('delete-member', (_, id) => {
  fs.rmSync(amethystPath('members', `${assertSafeId(id)}.json`), { force: true });
});

ipcMain.handle('list-members', () => listJsonIds(amethystPath('members')));

ipcMain.handle('get-next-member-id', () => {
  return nextSequentialId('m', listJsonIds(amethystPath('members')));
});

// ---------------------------------------------------------------------------
// IPC: journal entries
// ---------------------------------------------------------------------------

ipcMain.handle('read-entry', (_, id) => {
  return readJson(amethystPath('entries', `${assertSafeId(id)}.json`));
});

ipcMain.handle('write-entry', (_, entry) => {
  const id = assertSafeId(entry?.id);
  fs.mkdirSync(amethystPath('entries'), { recursive: true });
  fs.writeFileSync(amethystPath('entries', `${id}.json`), JSON.stringify(entry, null, 2));
});

ipcMain.handle('delete-entry', (_, id) => {
  fs.rmSync(amethystPath('entries', `${assertSafeId(id)}.json`), { force: true });
});

ipcMain.handle('list-entries', () => {
  const dir = amethystPath('entries');
  return listJsonIds(dir)
    .map((id) => readJson(path.join(dir, `${id}.json`)))
    .filter(Boolean)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
});

ipcMain.handle('get-next-entry-id', () => {
  return nextSequentialId('e', listJsonIds(amethystPath('entries')));
});

// ---------------------------------------------------------------------------
// IPC: current member (persisted in app config)
// ---------------------------------------------------------------------------

ipcMain.handle('get-current-member-id', () => {
  if (!vaultRoot) return undefined;
  return readVaultConfig().currentMemberId;
});

ipcMain.handle('set-current-member-id', (_, id) => {
  if (!vaultRoot) return;
  writeVaultConfig({ currentMemberId: id === undefined ? undefined : assertSafeId(id) });
});

// ---------------------------------------------------------------------------
// IPC: recent vaults
// ---------------------------------------------------------------------------

ipcMain.handle('get-recent-vaults', () => {
  return (readVaultConfig().recentVaults || []).filter((p) => existingDirectory(p));
});

ipcMain.handle('record-recent-vault', (_, vaultPath) => {
  const dir = existingDirectory(vaultPath);
  if (dir) rememberRecentVault(dir);
});

// ---------------------------------------------------------------------------
// IPC: vault validation
// ---------------------------------------------------------------------------

ipcMain.handle('validate-vault', async (_, vaultPath) => {
  try {
    if (!fs.existsSync(vaultPath)) {
      return { valid: false, error: 'Path does not exist', isExisting: false };
    }
    if (!fs.statSync(vaultPath).isDirectory()) {
      return { valid: false, error: 'Path is not a directory', isExisting: false };
    }
    const files = fs.readdirSync(vaultPath);
    if (files.length === 0) {
      return { valid: true, isExisting: false };
    }
    if (fs.existsSync(path.join(vaultPath, '.amethyst', 'members'))) {
      return { valid: true, isExisting: true };
    }
    return {
      valid: false,
      error: 'Path contains files but is not a valid vault (missing .amethyst/members directory)',
      isExisting: true,
    };
  } catch {
    return { valid: false, error: 'Unable to access path' };
  }
});

// ---------------------------------------------------------------------------
// Window
// ---------------------------------------------------------------------------

function resolvePreloadPath() {
  // The Vite build may name the output preload.js or preload.cjs depending on
  // the toolchain version, so accept either.
  for (const name of ['preload.js', 'preload.cjs']) {
    const candidate = path.join(__dirname, name);
    if (fs.existsSync(candidate)) return candidate;
  }
  console.error(`Preload script not found in ${__dirname}. The vault picker will not work.`);
  return path.join(__dirname, 'preload.js');
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: resolvePreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.on('preload-error', (_event, preloadPath, error) => {
    console.error(`Preload script failed to load (${preloadPath}):`, error);
  });

  const devServerUrl =
    typeof MAIN_WINDOW_VITE_DEV_SERVER_URL !== 'undefined' ? MAIN_WINDOW_VITE_DEV_SERVER_URL : undefined;
  const rendererName = typeof MAIN_WINDOW_VITE_NAME !== 'undefined' ? MAIN_WINDOW_VITE_NAME : 'main_window';

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${rendererName}/index.html`));
  }

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();

  // On macOS it's common to re-create a window when the dock icon is clicked
  // and no windows are open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
