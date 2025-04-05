const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const fs = require("fs");
const path = require("path");

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      // devTools: false,
    },
  });

  mainWindow.loadFile("index.html");
});

ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  });
  return result.filePaths[0] || null;
});

ipcMain.handle("get-folder-size", async (_, folderPath) => {
  function getSize(directory) {
    let totalSize = 0;
    let items = fs.readdirSync(directory, { withFileTypes: true });

    let data = items.map((item) => {
      let fullPath = path.join(directory, item.name);
      let size = item.isFile()
        ? fs.statSync(fullPath).size
        : getSize(fullPath).totalSize;

      totalSize += size;
      return { name: item.name, size, isFolder: item.isDirectory() };
    });

    return { totalSize, data };
  }

  return getSize(folderPath);
});

ipcMain.handle("show-in-folder", async (_, path) => {
  try {
    shell.showItemInFolder(path);
  } catch (error) {
    console.error("Error showing item in folder:", error);
  }
});
