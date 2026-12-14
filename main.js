const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const path = require("path");
const { Worker } = require("worker_threads");

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 480,
    minHeight: 480,
    title: "folder-weight",
    backgroundColor: "#252529",
    // The page draws its own title bar and window buttons (src/WindowControls.jsx).
    titleBarStyle: "hidden",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const sendMaximized = () =>
    mainWindow.webContents.send("window-maximized", mainWindow.isMaximized());
  mainWindow.on("maximize", sendMaximized);
  mainWindow.on("unmaximize", sendMaximized);

  mainWindow.loadFile(path.join(__dirname, "out", "renderer", "index.html"));
});

app.on("window-all-closed", () => app.quit());

ipcMain.handle("window-minimize", () => mainWindow.minimize());
ipcMain.handle("window-toggle-maximize", () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.handle("window-close", () => mainWindow.close());

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  });
  return result.filePaths[0] || null;
});

ipcMain.handle("get-home-folder", () => app.getPath("home"));

// Scanning runs in a worker so a large folder does not freeze the window. The worker of the last successful scan
// is kept, so opening folders inside it is instant.
let scanner = null;
let nextViewId = 0;

ipcMain.handle("scan-folder", async (event, folderPath) => {
  const worker = new Worker(path.join(__dirname, "scanner", "worker.js"), {
    workerData: folderPath,
  });
  const result = await new Promise((resolve, reject) => {
    worker.on("message", (message) => {
      if (message.type === "scanned") resolve(message.result);
      if (message.type === "progress")
        event.sender.send("scan-progress", message);
    });
    worker.once("error", reject);
    worker.once("exit", () => reject(new Error("The scan stopped early")));
  });
  scanner?.terminate();
  scanner = worker;
  return result;
});

ipcMain.handle("view-folder", (_, folderPath) => {
  if (!scanner) throw new Error("No folder has been scanned");
  const id = nextViewId++;
  const worker = scanner;
  return new Promise((resolve, reject) => {
    worker.on("message", function onMessage(message) {
      if (message.id !== id) return;
      worker.off("message", onMessage);
      if (message.error) reject(new Error(message.error));
      else resolve(message.view);
    });
    worker.postMessage({ id, path: folderPath });
  });
});

ipcMain.handle("show-in-folder", (_, itemPath) => {
  shell.showItemInFolder(path.normalize(itemPath));
});
