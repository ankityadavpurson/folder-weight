const UNITS = ["B", "KB", "MB", "GB", "TB"];

export function formatSize(bytes) {
  let value = bytes;
  let unit = 0;
  // Move up at 1000, not 1024, so that 1023 MB reads as 1.00 GB.
  while (value >= 999.5 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  // Three digits are enough to compare sizes: 1.52 GB, 16.9 GB, 902 MB.
  const decimals = unit === 0 || value >= 99.95 ? 0 : value >= 9.995 ? 1 : 2;
  return `${value.toFixed(decimals)} ${UNITS[unit]}`;
}

export function getPercentage(size, totalSize) {
  return totalSize === 0 ? 0 : (size / totalSize) * 100;
}

export function formatPercentage(percentage) {
  if (percentage > 0 && percentage < 0.1) return "<0.1%";
  return `${percentage.toFixed(1)}%`;
}
