const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const path = require("path");
const { Worker } = require("worker_threads");

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 480,
    minHeight: 400,
    title: "folder-weight",
    backgroundColor: "#252529",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "out", "renderer", "index.html"));
});

app.on("window-all-closed", () => app.quit());

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  });
  return result.filePaths[0] || null;
});

// Scanning runs in a worker so a large folder does not freeze the window.
ipcMain.handle(
  "get-folder-size",
  (_, folderPath) =>
    new Promise((resolve, reject) => {
      const worker = new Worker(path.join(__dirname, "scan-worker.js"), {
        workerData: folderPath,
      });
      worker.once("message", resolve);
      worker.once("error", reject);
      worker.once("exit", () => reject(new Error("The scan stopped early")));
    })
);

ipcMain.handle("show-in-folder", (_, itemPath) => {
  shell.showItemInFolder(path.normalize(itemPath));
});
