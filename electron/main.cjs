'use strict';

const { app, BrowserWindow, dialog, ipcMain, screen, session, shell } = require('electron');
const path = require('node:path');

app.setName('NetScape 95');
app.setAppUserModelId('ru.netscape95.browser');

let mainWindow;
let browserPreferences = { askDownloads: false };
const isDev = !app.isPackaged;

function safeWebUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createWindow() {
  const { width: workWidth, height: workHeight } = screen.getPrimaryDisplay().workAreaSize;
  mainWindow = new BrowserWindow({
    width: Math.min(1440, Math.max(820, workWidth - 48)),
    height: Math.min(920, Math.max(620, workHeight - 48)),
    minWidth: 820,
    minHeight: 600,
    show: false,
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: '#54a7a3',
    title: 'NetScape 95',
    icon: app.isPackaged
      ? path.join(process.resourcesPath, 'icon.ico')
      : path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webviewTag: true,
      spellcheck: false,
      devTools: isDev,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => { mainWindow = null; });

  if (isDev) {
    mainWindow.loadURL('http://127.0.0.1:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.on('will-attach-webview', (event, webPreferences, params) => {
    if (!safeWebUrl(params.src || '')) {
      event.preventDefault();
      return;
    }
    delete webPreferences.preload;
    webPreferences.nodeIntegration = false;
    webPreferences.contextIsolation = true;
    webPreferences.sandbox = true;
    webPreferences.webSecurity = true;
  });

  mainWindow.webContents.on('did-attach-webview', (_event, guestContents) => {
    guestContents.setWindowOpenHandler(({ url }) => {
      if (safeWebUrl(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    guestContents.on('will-navigate', (event, url) => {
      if (!safeWebUrl(url)) event.preventDefault();
    });
  });
}

app.whenReady().then(() => {
  const browserSession = session.fromPartition('persist:netscape95');
  for (const activeSession of [session.defaultSession, browserSession]) {
    activeSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
      // Browser permissions are opt-in by design. Site access is granted only
      // through a future in-app permission prompt, never by a blanket allow.
      callback(false);
    });

    activeSession.on('will-download', (_event, item) => {
      const filename = item.getFilename();
      if (browserPreferences.askDownloads) {
        item.pause();
        if (!mainWindow || mainWindow.isDestroyed()) {
          item.cancel();
        } else {
          dialog.showMessageBox(mainWindow, {
            type: 'question',
            title: 'NetScape 95 — загрузка файла',
            message: 'Разрешить загрузку файла?',
            detail: filename,
            buttons: ['Скачать', 'Отмена'],
            defaultId: 0,
            cancelId: 1,
            noLink: true,
          }).then(({ response }) => {
            if (response === 0) item.resume();
            else item.cancel();
          }).catch(() => item.cancel());
        }
      }
      item.once('done', (_doneEvent, state) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('download:complete', {
            filename,
            state,
            savePath: item.getSavePath(),
          });
        }
      });
    });
  }

  ipcMain.handle('app:get-version', () => app.getVersion());
  ipcMain.on('settings:update', (event, value) => {
    if (!mainWindow || event.sender !== mainWindow.webContents || !value || typeof value !== 'object') return;
    browserPreferences = { askDownloads: Boolean(value.askDownloads) };
  });
  ipcMain.on('window:minimize', () => mainWindow?.minimize());
  ipcMain.on('window:close', () => mainWindow?.close());
  ipcMain.handle('window:is-maximized', () => !!mainWindow?.isMaximized());
  ipcMain.handle('window:toggle-maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
  });
  ipcMain.handle('shell:open-external', (_event, url) => {
    if (!safeWebUrl(url)) return false;
    return shell.openExternal(url).then(() => true);
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
