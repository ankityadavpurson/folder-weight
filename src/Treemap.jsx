import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "xedonium/Button";
import { Flex } from "xedonium/Flex";
import { Tooltip } from "xedonium/Tooltip";
import { getColor } from "./categories";
import { formatSize } from "./format";
import { layoutTreemap } from "./layoutTreemap";

const GAP = 4;
const HEADER = 30;
const MAX_TILES = 40;

/** Keeps the largest items and folds the rest into a single "more" tile. */
function foldSmallItems(items, limit, parentPath) {
  if (items.length <= limit) return items;
  const rest = items.slice(limit - 1);
  const folded = {
    name: `${rest.length} more`,
    path: `${parentPath}|more`,
    size: rest.reduce((sum, item) => sum + item.size, 0),
    isRest: true,
    category: "other",
    tier: null,
    children: [],
  };
  return [...items.slice(0, limit - 1), folded].sort((a, b) => b.size - a.size);
}

function Tile({ item, x, y, width, height, mode, nested, onOpen }) {
  const color = getColor(item, mode);
  const showName = width > 46 && height > 34;
  const isParent = !nested && item.hasTiles;
  const showSize = isParent
    ? width > 130 && height > 24
    : width > 96 && height > 52;
  const large = !nested && width > 170 && height > 110;
  const size = formatSize(item.size);

  const tint = (amount) =>
    `color-mix(in srgb, ${color} ${amount}%, rgb(var(--color-app-card)))`;
  const background = item.tier
    ? `repeating-linear-gradient(135deg, ${tint(14)} 0 7px, ${tint(30)} 7px 9px)`
    : tint(nested ? 24 : 14);

  return (
    <Flex
      gap={0}
      className="absolute"
      style={{ left: x, top: y, width, height }}
    >
      <Tooltip text={`${item.name} · ${size}`} fullWidth className="h-full">
        <Button
          aria-label={`${item.name}, ${size}`}
          onClick={() => onOpen(item.opens ?? item)}
          style={{ background, borderColor: tint(item.tier ? 70 : 45) }}
          className={`h-full w-full min-w-0 !gap-1 overflow-hidden ${showName ? "!p-2" : "!p-0"} !font-normal !normal-case !tracking-normal !text-app-text hover:brightness-95 focus-visible:z-10 dark:hover:brightness-125 !items-start !justify-between ${isParent ? "" : "flex-col"}`}
        >
          {showName && (
            <span
              className={`min-w-0 max-w-full truncate leading-4 ${nested ? "" : "font-semibold"}`}
            >
              {item.name}
            </span>
          )}
          {showSize && (
            <span
              className={`shrink-0 whitespace-nowrap font-mono leading-tight ${
                isParent
                  ? "text-app-soft"
                  : large
                    ? "text-xl font-bold"
                    : "font-semibold"
              }`}
            >
              {size}
            </span>
          )}
        </Button>
      </Tooltip>
    </Flex>
  );
}

/** Two levels of a folder as tiles sized by the space they use. */
export default function Treemap({ view, mode, onOpen, onShowAll }) {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Each tile gives up half a gap on every side, so the outer edge is extended by the same amount.
  const inset = (tile) => ({
    ...tile,
    x: tile.x + GAP / 2,
    y: tile.y + GAP / 2,
    width: tile.width - GAP,
    height: tile.height - GAP,
  });
  const bigEnough = (tile) => tile.width > 3 && tile.height > 3;

  const tiles = layoutTreemap(
    foldSmallItems(view.items, MAX_TILES, view.path),
    {
      x: -GAP / 2,
      y: -GAP / 2,
      width: box.width + GAP,
      height: box.height + GAP,
    }
  )
    .map(inset)
    .filter(bigEnough)
    .flatMap((tile) => {
      const { item, x, y, width, height } = tile;
      if (item.children.length === 0 || width < 90 || height < 80)
        return [tile];
      // Children past the preview limit share one tile, which opens the folder itself.
      const shown = item.children.reduce((sum, child) => sum + child.size, 0);
      const rest = {
        name: "Smaller items",
        path: `${item.path}|more`,
        size: item.size - shown,
        category: item.category,
        tier: item.tier,
        opens: item,
      };
      const inner = layoutTreemap(
        [...item.children, rest].sort((a, b) => b.size - a.size),
        {
          x: x + GAP,
          y: y + HEADER,
          width: width - GAP * 2,
          height: height - HEADER - GAP,
        }
      )
        .map(inset)
        .filter(bigEnough)
        .map((child) => ({ ...child, nested: true }));
      return [{ ...tile, item: { ...item, hasTiles: true } }, ...inner];
    });

  return (
    <div ref={ref} className="relative min-h-[26rem] flex-1">
      {tiles.map((tile) => (
        <Tile
          key={tile.item.path}
          {...tile}
          mode={mode}
          onOpen={tile.item.isRest ? onShowAll : onOpen}
        />
      ))}
    </div>
  );
}
