document.getElementById("select-folder").addEventListener("click", async () => {
  const folderPath = await window.electron.selectFolder();
  if (folderPath) loadFolder(folderPath);
});
let folderHistory = []; // Stack to store navigation history

async function loadFolder(folderPath) {
  if (
    folderHistory.length === 0 ||
    folderHistory[folderHistory.length - 1] !== folderPath
  ) {
    folderHistory.push(folderPath); // Add current folder to history
  }

  const folderInfo = await window.electron.getFolderSize(folderPath);
  const { data, totalSize } = folderInfo;

  document.getElementById(
    "folder-name"
  ).innerText = `📂 Current Folder: ${folderPath}`;
  document.getElementById(
    "total-size"
  ).innerText = `🗂️ Total Size: ${formatSize(totalSize)}`;

  let fileList = document.getElementById("file-list");
  fileList.innerHTML = "";

  const getPercentage = (size) => {
    return ((size / totalSize) * 100).toFixed(5);
  };

  // Add "Back" button if not in the root directory
  if (folderHistory.length > 1) {
    let backButton = document.createElement("li");
    backButton.innerHTML = "⬅️ Back";
    backButton.style.cursor = "pointer";
    backButton.style.fontWeight = "bold";
    backButton.onclick = goBack;
    fileList.appendChild(backButton);
  }

  // Render files and folders
  data.forEach((item) => {
    let li = document.createElement("li");
    const percentage = getPercentage(item.size);
    const size = formatSize(item.size)
    const name = item.name
    // const listItem = item.isFolder
    //   ? `<span>📁 ${name} - ${percentage}</span><span>${size}</span>`
    //   : `<span>📄 ${name} - ${percentage}</span><span>${size}</span>`;
    const icon = item.isFolder ? "📁" : "📄";
    const listItem = `
    <li>
        <div style="font-size: 35px">${icon}</div>
        <div>
            <div class="data-container">
            <span>${name} - ${percentage}%</span>
            <span>${size}</span>
            </div>
            <div class="used-bar-container">
            <span class="used-bar-1" style="width:${percentage}%"></span>
            <span class="used-bar-2" style="width:${100 - percentage}%"></span>
            </div>
        </div>
    </li>`
    li.innerHTML = `${listItem}`;
    li.style.cursor = item.isFolder ? "pointer" : "default";
    li.onclick = () =>
      item.isFolder && loadFolder(`${folderPath}/${name}`);
    fileList.appendChild(li);
  });
}

function goBack() {
  folderHistory.pop(); // Remove current folder
  if (folderHistory.length > 0) {
    loadFolder(folderHistory[folderHistory.length - 1]); // Load previous folder
  }
}

function formatSize(bytes) {
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  let i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(2) + " " + sizes[i];
}
