document.getElementById("select-folder").addEventListener("click", async () => {
  const folderPath = await window.electron.selectFolder();
  if (folderPath) loadFolder(folderPath);
});
let folderHistory = [];

async function loadFolder(folderPath) {
  showLoader();
  if (
    folderHistory.length === 0 ||
    folderHistory[folderHistory.length - 1] !== folderPath
  ) {
    folderHistory.push(folderPath);
  }

  const folderInfo = await window.electron.getFolderSize(folderPath);
  const { data, totalSize } = folderInfo;

  const folderNameElm = document.getElementById("folder-name");
  folderNameElm.innerHTML = `📂 Current Folder: ${folderPath.replaceAll(
    "/",
    "\\"
  )}`;
  folderNameElm.title = folderPath;
  folderNameElm.style.cursor = "pointer";
  folderNameElm.onclick = () => window.electron.showInFolder(folderPath);

  const totalSizeElm = document.getElementById("total-size");
  totalSizeElm.innerHTML = `<span>🗂️</span><span>Total Size: ${formatSize(
    totalSize
  )} - ${data.length} item(s)</span>`;

  let fileList = document.getElementById("file-list");
  fileList.innerHTML = "";

  const getPercentage = (size) => {
    if (size === 0) return 0;
    if (size === totalSize) return 100;
    return ((size / totalSize) * 100).toFixed(5);
  };

  if (folderHistory.length > 1) {
    let backButton = document.createElement("li");
    backButton.innerHTML = `<span>⬅️</span><span>Back</span>`;
    backButton.classList.add("back-button");
    backButton.onclick = goBack;
    fileList.appendChild(backButton);
  }

  const renderItem = (item) => {
    const li = document.createElement("li");
    const percentage = getPercentage(item.size);
    const size = formatSize(item.size);
    const fileType = item.isFolder ? "" : item.name.split(".").pop();
    const name =
      item.name.split(".")[0].length > 30
        ? `${item.name.split(".")[0].slice(0, 30)}...${fileType}`
        : item.name;
    const icon = item.isFolder ? "📁" : "📄";
    const listItem = `
    <div style="font-size: 35px">${icon}</div>
    <div>
        <div class="data-container">
          <span title="${item.name}">${name} - ${percentage}%</span>
          <span>${size}</span>
        </div>
        <div class="used-bar-container">
          <span class="used-bar-1" style="width:${percentage}%"></span>
          <span class="used-bar-2" style="width:${100 - percentage}%"></span>
        </div>
    </div>`;
    li.innerHTML = `${listItem}`;
    li.style.cursor = "pointer";
    li.onclick = () =>
      item.isFolder
        ? loadFolder(`${folderPath}/${item.name}`)
        : window.electron.showInFolder(`${folderPath}/${item.name}`);
    fileList.appendChild(li);
  };

  const listItemRender = (data, isFolder) => {
    if (data.length === 0) return;
    const itemCount = data.length;
    const li = document.createElement("li");
    li.classList.add("folder-count");
    li.innerHTML = `<span>${itemCount} ${
      isFolder ? "folder(s)" : "file(s)"
    }</span>`;
    fileList.appendChild(li);
    data.sort((a, b) => b.size - a.size).forEach(renderItem);
  };

  const folderData = data.filter((item) => item.isFolder);
  listItemRender(folderData, true);

  const fileData = data.filter((item) => !item.isFolder);
  listItemRender(fileData);

  hideLoader();
}

function goBack() {
  folderHistory.pop(); // Remove current folder
  if (folderHistory.length > 0) {
    loadFolder(folderHistory[folderHistory.length - 1]); // Load previous folder
  }
}

function formatSize(bytes) {
  if (bytes === 0) return "0 B";
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  let i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(2) + " " + sizes[i];
}

function showLoader() {
  const loaderBarFIll = document.getElementById("loading-bar-fill");
  if (loaderBarFIll) loaderBarFIll.style.width = "0%";
  const loader = document.getElementById("loader");
  if (loader) loader.style.display = "flex";
}

function hideLoader() {
  const loaderBarFIll = document.getElementById("loading-bar-fill");
  if (loaderBarFIll) loaderBarFIll.style.width = "0%";
  const loader = document.getElementById("loader");
  if (loader) loader.style.display = "none";
}
