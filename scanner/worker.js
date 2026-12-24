// Scans one folder, then stays alive to answer "what is inside this folder" from memory.
const fs = require("./fs");
const path = require("path");
const { Worker, parentPort, workerData } = require("worker_threads");
const { RULES, findRule, findCategory } = require("./rules");

const root = path.resolve(workerData);
const NO_DIRS = new Map();

const READERS = 8;
const MAX_BATCH = 32;
const PROGRESS_INTERVAL = 200;

/** Reads every folder under the root into a tree. Sizes cover only a folder's own files until `addUp` runs. */
function readTree() {
  return new Promise((resolve, reject) => {
    const createNode = () => ({ size: 0, dirs: NO_DIRS, rule: null });
    const tree = createNode();
    const queue = [{ path: root, node: tree }];
    const idle = [];
    const readers = [];
    // Items Windows would not let us read. They count as 0 bytes.
    let skipped = 0;
    let files = 0;
    let size = 0;
    let lastProgress = Date.now();

    const finish = (settle, value) => {
      for (const reader of readers) reader.terminate();
      settle(value);
    };

    const handOut = () => {
      while (queue.length > 0 && idle.length > 0) {
        const share = Math.ceil(queue.length / READERS);
        const batch = queue.splice(-Math.min(share, MAX_BATCH));
        const reader = idle.pop();
        reader.batch = batch;
        reader.postMessage(batch.map((entry) => entry.path));
      }
      if (queue.length === 0 && idle.length === READERS)
        finish(resolve, { tree, skipped });
    };

    const onResults = (reader, results) => {
      results.forEach((result, index) => {
        const { path: folderPath, node } = reader.batch[index];
        if (result.error && node === tree) {
          finish(reject, new Error(result.error));
          return;
        }
        node.size = result.size;
        node.hasGit = result.hasGit;
        node.hasPackageJson = result.hasPackageJson;
        skipped += result.skipped;
        files += result.files;
        size += result.size;
        if (result.dirs.length > 0) node.dirs = new Map();
        for (const name of result.dirs) {
          const child = createNode();
          node.dirs.set(name, child);
          queue.push({ path: path.join(folderPath, name), node: child });
        }
      });
      if (Date.now() - lastProgress > PROGRESS_INTERVAL) {
        lastProgress = Date.now();
        parentPort.postMessage({ type: "progress", files, size });
      }
      idle.push(reader);
      handOut();
    };

    for (let i = 0; i < READERS; i++) {
      const reader = new Worker(path.join(__dirname, "reader.js"));
      reader.on("message", (results) => onResults(reader, results));
      reader.on("error", (error) => finish(reject, error));
      readers.push(reader);
      idle.push(reader);
    }
    handOut();
  });
}

/** Adds subfolders to each folder's size, and collects the folders that match a cleanup rule. */
function addUp(folderPath, node, insideMatch, matches) {
  for (const [name, child] of node.dirs) {
    const fullPath = path.join(folderPath, name);
    // Nothing inside a match is matched again, so sizes never overlap.
    const rule = insideMatch ? null : findRule(fullPath, node.hasPackageJson);
    addUp(fullPath, child, insideMatch || Boolean(rule), matches);
    child.rule = rule ?? null;
    if (rule && child.size > 0) {
      if (!matches.has(rule)) matches.set(rule, []);
      matches.get(rule).push({ path: fullPath, size: child.size });
    }
    node.size += child.size;
  }
}

/** The items directly inside a folder, largest first. */
function listItems(folderPath, node, inherited) {
  const items = [];
  for (const [name, child] of node.dirs) {
    items.push({
      name,
      path: path.join(folderPath, name),
      size: child.size,
      isFolder: true,
      category: findCategory(name, child, inherited.category),
      tier: child.rule?.tier ?? inherited.tier,
      node: child,
    });
  }
  let files = [];
  try {
    files = fs.readdirSync(folderPath, { withFileTypes: true });
  } catch {
    // Already counted as skipped during the scan.
  }
  for (const file of files) {
    if (!file.isFile()) continue;
    const fullPath = path.join(folderPath, file.name);
    let size = 0;
    try {
      size = fs.lstatSync(fullPath).size;
    } catch {
      // Deleted since the scan, or not readable.
    }
    items.push({
      name: file.name,
      path: fullPath,
      size,
      isFolder: false,
      category: inherited.category,
      tier: inherited.tier,
    });
  }
  return items.sort((a, b) => b.size - a.size);
}

// Tiles are only drawn for the largest items, so only those get their contents listed.
const PREVIEWED_FOLDERS = 30;
const PREVIEWED_ITEMS = 16;

function viewFolder(tree, folderPath) {
  let node = tree;
  let current = root;
  let inherited = {
    category: findCategory(path.basename(root), tree, "other"),
    tier: null,
  };
  for (const name of path.relative(root, folderPath).split(path.sep)) {
    if (!name) continue;
    node = node.dirs.get(name);
    if (!node) throw new Error(`Not part of this scan: ${folderPath}`);
    current = path.join(current, name);
    inherited = {
      category: findCategory(name, node, inherited.category),
      tier: node.rule?.tier ?? inherited.tier,
    };
  }

  const items = listItems(current, node, inherited).map(
    ({ node: child, ...item }, index) => ({
      ...item,
      children:
        child && index < PREVIEWED_FOLDERS
          ? listItems(item.path, child, item)
              .slice(0, PREVIEWED_ITEMS)
              .map(({ node: _, ...grandchild }) => grandchild)
          : [],
    })
  );
  return { path: current, size: node.size, items };
}

function recommend(matches) {
  return RULES.filter((rule) => matches.has(rule))
    .map((rule) => {
      const locations = matches.get(rule).sort((a, b) => b.size - a.size);
      return {
        id: rule.id,
        title: rule.title,
        tier: rule.tier,
        note: rule.note,
        contentsOnly: Boolean(rule.contentsOnly),
        size: locations.reduce((sum, location) => sum + location.size, 0),
        locations,
      };
    })
    .sort((a, b) => b.size - a.size);
}

// An unreadable top-level folder rejects, which ends this worker with an error that the window shows.
readTree().then(({ tree, skipped }) => {
  const matches = new Map();
  addUp(root, tree, false, matches);

  parentPort.on("message", ({ id, path: folderPath }) => {
    try {
      const view = viewFolder(tree, folderPath);
      parentPort.postMessage({ type: "view", id, view });
    } catch (error) {
      parentPort.postMessage({ type: "view", id, error: error.message });
    }
  });

  parentPort.postMessage({
    type: "scanned",
    result: {
      view: viewFolder(tree, root),
      recommendations: recommend(matches),
      skipped,
    },
  });
});
