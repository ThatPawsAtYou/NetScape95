'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netScape', {
  isElectron: true,
  version: process.env.npm_package_version || '1.0.0',
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  updateSettings: (settings) => ipcRenderer.send('settings:update', settings),
  platform: process.platform,
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  onDownload: (callback) => {
    const listener = (_event, download) => callback(download);
    ipcRenderer.on('download:complete', listener);
    return () => ipcRenderer.removeListener('download:complete', listener);
  },
});
