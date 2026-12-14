// What the app recommends cleaning up.
//
// tier "safe":   caches and build output that tools create again when they need them.
// tier "review": large, but you may still want it, or it takes work to get back.
//
// `endsWith` matches the end of a folder's path. `inProject` matches a folder by name, but only next to a
// package.json and outside AppData, Program Files and dot folders, where installed apps keep their own copies.
const RULES = [
  {
    id: "npm",
    title: "npm cache",
    tier: "safe",
    note: "Downloaded packages. npm fetches them again when needed.",
    endsWith: ["\\appdata\\local\\npm-cache", "\\.npm"],
  },
  {
    id: "build",
    title: "Next.js & Turbo build output",
    tier: "safe",
    note: "Created again by the next build.",
    inProject: [".next", ".turbo"],
  },
  {
    id: "yarn",
    title: "Yarn cache",
    tier: "safe",
    note: "Downloaded packages. Yarn fetches them again when needed.",
    endsWith: ["\\appdata\\local\\yarn\\cache"],
  },
  {
    id: "bun",
    title: "Bun cache",
    tier: "safe",
    note: "Downloaded packages. Bun fetches them again when needed.",
    endsWith: ["\\.bun\\install\\cache"],
  },
  {
    id: "gradle",
    title: "Gradle caches",
    tier: "safe",
    note: "Downloaded dependencies and build output. The next build is slower.",
    endsWith: ["\\.gradle\\caches"],
  },
  {
    id: "python",
    title: "pip & uv caches",
    tier: "safe",
    note: "Downloaded Python packages, fetched again when needed.",
    endsWith: [
      "\\appdata\\local\\pip\\cache",
      "\\appdata\\local\\uv\\cache",
      "\\.cache\\uv",
    ],
  },
  {
    id: "electron",
    title: "Electron download caches",
    tier: "safe",
    note: "Electron and electron-builder downloads, fetched again when needed.",
    endsWith: [
      "\\appdata\\local\\electron\\cache",
      "\\appdata\\local\\electron-builder\\cache",
    ],
  },
  {
    id: "node-modules",
    title: "node_modules",
    tier: "review",
    note: "Installed project dependencies. Run your package manager's install to get them back.",
    inProject: ["node_modules"],
  },
  {
    id: "android",
    title: "Android SDK & emulators",
    tier: "review",
    note: "Needed for Android development. Emulators lose their data.",
    endsWith: ["\\appdata\\local\\android\\sdk", "\\.android\\avd"],
  },
  {
    id: "models",
    title: "Downloaded AI models",
    tier: "review",
    note: "Ollama and Hugging Face models. They are large to download again.",
    endsWith: ["\\.ollama\\models", "\\.cache\\huggingface"],
  },
  {
    id: "browsers",
    title: "Playwright & Puppeteer browsers",
    tier: "review",
    note: "Browser tests and scripts fail until these are installed again.",
    endsWith: ["\\appdata\\local\\ms-playwright", "\\.cache\\puppeteer"],
  },
  {
    id: "temp",
    title: "Temporary files",
    tier: "review",
    note: "Close other apps first. Files still in use are left alone.",
    endsWith: ["\\appdata\\local\\temp"],
    // Windows expects the folder itself to exist, so only its contents go.
    contentsOnly: true,
  },
];

const INSTALLED =
  /\\(appdata|windows|program files|program files \(x86\)|programdata|node_modules|\.[^\\]+)\\/;

/** The rule a folder matches, if any. `besidePackageJson`: its parent folder has a package.json. */
function findRule(fullPath, besidePackageJson) {
  const lower = fullPath.toLowerCase();
  const name = lower.slice(lower.lastIndexOf("\\") + 1);
  return RULES.find(
    (rule) =>
      rule.endsWith?.some((end) => lower.endsWith(end)) ||
      (rule.inProject?.includes(name) &&
        besidePackageJson &&
        !INSTALLED.test(lower))
  );
}

const CATEGORY_BY_NAME = {
  documents: "documents",
  pictures: "documents",
  videos: "documents",
  music: "documents",
  downloads: "documents",
  desktop: "documents",
  onedrive: "documents",
  ".ollama": "models",
  ".lmstudio": "models",
  huggingface: "models",
  node_modules: "tools",
  "npm-cache": "tools",
  "ms-playwright": "tools",
  appdata: "system",
  windows: "system",
  programdata: "system",
  "program files": "system",
  "program files (x86)": "system",
};

/** Category of a folder, or the one it inherits from its parent. */
function findCategory(name, node, inherited) {
  const lower = name.toLowerCase();
  if (CATEGORY_BY_NAME[lower]) return CATEGORY_BY_NAME[lower];
  if (node.rule?.id === "models") return "models";
  if (node.rule && node.rule.id !== "temp") return "tools";
  if (inherited !== "other") return inherited;
  const isProject = (folder) => folder.hasGit || folder.hasPackageJson;
  if (isProject(node) || [...node.dirs.values()].some(isProject))
    return "projects";
  return lower.startsWith(".") ? "tools" : "other";
}

module.exports = { RULES, findRule, findCategory };
