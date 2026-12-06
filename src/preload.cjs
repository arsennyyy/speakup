'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('speakup', {
  speechStatus: () => ipcRenderer.invoke('speech:status'),
  recognize: audio => ipcRenderer.invoke('speech:recognize', audio),
});
