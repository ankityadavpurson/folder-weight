/**
 * Squarified treemap: splits a rectangle into one tile per item, with areas in proportion to `size` and shapes kept
 * close to square. `items` must be sorted largest first. Returns [{ item, x, y, width, height }].
 */
export function layoutTreemap(items, { x, y, width, height }) {
  const visible = items.filter((item) => item.size > 0);
  const total = visible.reduce((sum, item) => sum + item.size, 0);
  if (total === 0 || width <= 0 || height <= 0) return [];

  const scale = (width * height) / total;
  const tiles = [];
  let start = 0;

  while (start < visible.length) {
    const side = Math.min(width, height);
    let end = start;
    let rowArea = 0;
    let best = Infinity;

    // Grow the row for as long as its least square tile keeps getting better.
    while (end < visible.length) {
      const area = rowArea + visible[end].size * scale;
      const thickness = area / side;
      const largest = (visible[start].size * scale) / thickness;
      const smallest = (visible[end].size * scale) / thickness;
      const worst = Math.max(largest / thickness, thickness / smallest);
      if (worst > best) break;
      best = worst;
      rowArea = area;
      end++;
    }

    const thickness = rowArea / side;
    let offset = 0;
    for (const item of visible.slice(start, end)) {
      const length = (item.size * scale) / thickness;
      tiles.push(
        width >= height
          ? { item, x, y: y + offset, width: thickness, height: length }
          : { item, x: x + offset, y, width: length, height: thickness },
      );
      offset += length;
    }
    if (width >= height) {
      x += thickness;
      width -= thickness;
    } else {
      y += thickness;
      height -= thickness;
    }
    start = end;
  }
  return tiles;
}
