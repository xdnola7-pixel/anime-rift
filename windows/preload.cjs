'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// The game renderer has no Node integration. Only one narrow Google action is exposed.
contextBridge.exposeInMainWorld('AnimeRiftDesktopOAuth', Object.freeze({
  google: () => ipcRenderer.invoke('animerift:google-sign-in'),
}));
