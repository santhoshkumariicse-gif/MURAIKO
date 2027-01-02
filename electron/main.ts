import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, session } from 'electron';
import { DatabaseManager } from './db/databaseManager';
import { resolveAndMigrateUserData } from './db/userDataMigration';
import { registerIpcHandlers } from './ipc/handlers';
import {
  buildStartupErrorHtml,
  focusExistingWindow,
  tryInitializeDatabase,
  type StartupDbFailure,
} from './startup/startupGuard';

let dbManager: DatabaseManager | null = null;
let mainWindow: BrowserWindow | null = null;
let blockedExternalRequests = 0;

function isAllowedOfflineUrl(url: string): boolean {
  return (
    url.startsWith('file://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('devtools://')
  );
}

function installOfflineGuards(): void {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    if (isAllowedOfflineUrl(details.url)) {
      callback({});
      return;
    }
    blockedExternalRequests += 1;
    callback({ cancel: true });
  });

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'self';",
        ],
      },
    });
  });
}

function resolveAppIconPath(): string | undefined {
  const candidates = [
    path.join(__dirname, '..', '..', 'assets', 'brand', 'muraiko.ico'),
    path.join(process.resourcesPath ?? '', 'assets', 'brand', 'muraiko.ico'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function createWindow(): BrowserWindow {
  const iconPath = resolveAppIconPath();
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0D0B0A',
    title: 'MURAIKAL',
    icon: iconPath,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  const rendererPath = path.join(__dirname, '..', '..', 'dist', 'index.html');
  const allowedOriginFilePrefix = `file://${path.resolve(path.dirname(rendererPath)).replace(/\\/g, '/')}`;

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, targetUrl) => {
    const normalized = targetUrl.replace(/\\/g, '/').toLowerCase();
    if (!normalized.startsWith(allowedOriginFilePrefix.toLowerCase())) {
      event.preventDefault();
    }
  });

  void win.loadFile(rendererPath);
  return win;
}

function createErrorWindow(failure: StartupDbFailure): BrowserWindow {
  const iconPath = resolveAppIconPath();
  const win = new BrowserWindow({
    width: 640,
    height: 460,
    minWidth: 480,
    minHeight: 360,
    backgroundColor: '#0D0B0A',
    title: 'MURAIKAL — Database Error',
    icon: iconPath,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const html = buildStartupErrorHtml(failure);
  void win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
  return win;
}

// Enforce single-instance protection (DEF-016) before initializing SQLite or windows.
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    focusExistingWindow(mainWindow);
  });

  app.whenReady().then(() => {
    app.setName('MURAIKAL');
    // Safely resolve and migrate pre-rebrand %APPDATA%\MURAIKO data without overwriting or deleting legacy files.
    const migration = resolveAndMigrateUserData(app.getPath('appData'), 'MURAIKO', 'MURAIKAL');
    app.setPath('userData', migration.targetDir);
    if (migration.warnings.length > 0) {
      for (const w of migration.warnings) {
        process.stderr.write(`[MURAIKAL userData] ${w}\n`);
      }
    }
    if (process.platform === 'win32') {
      app.setAppUserModelId('com.muraikal.app');
    }
    installOfflineGuards();

    // Default to isolated personal DB in userData directory.
    // Never delete or overwrite a failing/corrupted database automatically (DEF-008).
    const dbInit = tryInitializeDatabase(
      () => new DatabaseManager(app.getPath('userData'), 'personal'),
    );
    if (!dbInit.ok) {
      process.stderr.write(
        `[MURAIKAL startup] Database initialization failed (${dbInit.errorCode}): ${dbInit.summary}\n`,
      );
      mainWindow = createErrorWindow(dbInit);
      return;
    }

    dbManager = dbInit.manager;
    registerIpcHandlers(dbManager, () => blockedExternalRequests);

    mainWindow = createWindow();
    mainWindow.on('closed', () => {
      mainWindow = null;
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createWindow();
        mainWindow.on('closed', () => {
          mainWindow = null;
        });
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  dbManager?.closeAll();
  dbManager = null;
});
