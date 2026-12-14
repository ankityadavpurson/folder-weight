const fs = require("fs");
const path = require("path");
const { parentPort, workerData } = require("worker_threads");

// Files and folders Windows would not let us read. They count as 0 bytes.
let skipped = 0;

function fileSize(filePath) {
  try {
    return fs.lstatSync(filePath).size;
  } catch {
    skipped++;
    return 0;
  }
}

function folderSize(root) {
  let total = 0;
  const pending = [root];
  while (pending.length > 0) {
    const directory = pending.pop();
    let items;
    try {
      items = fs.readdirSync(directory, { withFileTypes: true });
    } catch {
      skipped++;
      continue;
    }
    for (const item of items) {
      const fullPath = path.join(directory, item.name);
      // Links and junctions are neither, so they are never followed or counted twice.
      if (item.isDirectory()) pending.push(fullPath);
      else if (item.isFile()) total += fileSize(fullPath);
    }
  }
  return total;
}

// An unreadable top-level folder throws, and the window shows the error.
const data = fs
  .readdirSync(workerData, { withFileTypes: true })
  .map((item) => {
    const fullPath = path.join(workerData, item.name);
    const isFolder = item.isDirectory();
    let size = 0;
    if (isFolder) size = folderSize(fullPath);
    else if (item.isFile()) size = fileSize(fullPath);
    return { name: item.name, path: fullPath, size, isFolder };
  })
  .sort((a, b) => b.size - a.size);

const totalSize = data.reduce((sum, item) => sum + item.size, 0);
parentPort.postMessage({ totalSize, data, skipped });
