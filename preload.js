const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  selectFolder: () => ipcRenderer.invoke("select-folder"),
  getHomeFolder: () => ipcRenderer.invoke("get-home-folder"),
  scanFolder: (folderPath) => ipcRenderer.invoke("scan-folder", folderPath),
  onScanProgress: (listener) => {
    const handler = (_, progress) => listener(progress);
    ipcRenderer.on("scan-progress", handler);
    return () => ipcRenderer.off("scan-progress", handler);
  },
  viewFolder: (folderPath) => ipcRenderer.invoke("view-folder", folderPath),
  showInFolder: (path) => ipcRenderer.invoke("show-in-folder", path),
});
