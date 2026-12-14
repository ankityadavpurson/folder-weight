const UNITS = ["B", "KB", "MB", "GB", "TB"];

export function formatSize(bytes) {
  if (bytes === 0) return "0 B";
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    UNITS.length - 1
  );
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 2)} ${UNITS[i]}`;
}

export function getPercentage(size, totalSize) {
  return totalSize === 0 ? 0 : (size / totalSize) * 100;
}

export function formatPercentage(percentage) {
  if (percentage > 0 && percentage < 0.01) return "<0.01%";
  return `${percentage.toFixed(2)}%`;
}
