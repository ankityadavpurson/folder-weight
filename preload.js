const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  selectFolder: () => ipcRenderer.invoke("select-folder"),
  getFolderSize: (folderPath) =>
    ipcRenderer.invoke("get-folder-size", folderPath),
  showInFolder: (path) => ipcRenderer.invoke("show-in-folder", path),
});
