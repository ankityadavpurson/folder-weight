// Reads batches of folders for worker.js. Several of these run at once, because looking up file sizes one at a
// time is slow on Windows.
const fs = require("./fs");
const path = require("path");
const { parentPort } = require("worker_threads");

function readFolder(folderPath) {
  const result = {
    size: 0,
    files: 0,
    skipped: 0,
    dirs: [],
    hasGit: false,
    hasPackageJson: false,
    error: null,
  };
  let items;
  try {
    items = fs.readdirSync(folderPath, { withFileTypes: true });
  } catch (error) {
    result.skipped = 1;
    result.error = error.message;
    return result;
  }
  for (const item of items) {
    if (item.name === ".git") result.hasGit = true;
    // Links and junctions are neither, so they are never followed or counted twice.
    if (item.isDirectory()) {
      result.dirs.push(item.name);
    } else if (item.isFile()) {
      if (item.name === "package.json") result.hasPackageJson = true;
      try {
        result.size += fs.lstatSync(path.join(folderPath, item.name)).size;
        result.files++;
      } catch {
        result.skipped++;
      }
    }
  }
  return result;
}

parentPort.on("message", (folderPaths) => {
  parentPort.postMessage(folderPaths.map(readFolder));
});
