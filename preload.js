const { contextBridge, ipcRenderer } = require("electron");

/** Calls `listener` with each message on a channel. Returns a function that stops it. */
function subscribe(channel, listener) {
  const handler = (_, value) => listener(value);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.off(channel, handler);
}

contextBridge.exposeInMainWorld("electron", {
  minimizeWindow: () => ipcRenderer.invoke("window-minimize"),
  toggleMaximizeWindow: () => ipcRenderer.invoke("window-toggle-maximize"),
  closeWindow: () => ipcRenderer.invoke("window-close"),
  onWindowMaximized: (listener) => subscribe("window-maximized", listener),
  selectFolder: () => ipcRenderer.invoke("select-folder"),
  getHomeFolder: () => ipcRenderer.invoke("get-home-folder"),
  scanFolder: (folderPath) => ipcRenderer.invoke("scan-folder", folderPath),
  onScanProgress: (listener) => subscribe("scan-progress", listener),
  viewFolder: (folderPath) => ipcRenderer.invoke("view-folder", folderPath),
  showInFolder: (path) => ipcRenderer.invoke("show-in-folder", path),
});
