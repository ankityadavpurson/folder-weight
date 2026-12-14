import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "xedonium/Button";
import { Flex } from "xedonium/Flex";
import { Tooltip } from "xedonium/Tooltip";
import Legend from "./Legend";
import { getColor } from "./categories";
import { formatSize } from "./format";
import { layoutTreemap } from "./layoutTreemap";

const GAP = 4;
const HEADER = 32;
const MAX_TILES = 60;
// Thinner tiles are slivers that cannot be read or clicked, so their items are left out.
const MIN_SIDE = 22;

/**
 * Lays out as many of the largest items as fit without slivers. Items left out are added to `rest`, a tile that stands
 * for everything not shown, or dropped when there is no room for that either.
 */
function fitTiles(items, rest, box) {
  const isSliver = ({ width, height }) => Math.min(width, height) < MIN_SIDE;
  const kept = items.filter((item) => item.size > 0).slice(0, MAX_TILES);
  let restSize =
    rest.size +
    items.slice(kept.length).reduce((sum, item) => sum + item.size, 0);

  while (kept.length > 0) {
    if (restSize > 0) {
      const withRest = [...kept, { ...rest, size: restSize }];
      const tiles = layoutTreemap(
        withRest.sort((a, b) => b.size - a.size),
        box,
      );
      if (!tiles.some(isSliver)) return tiles;
    }
    const tiles = layoutTreemap(kept, box);
    if (kept.length === 1 || !tiles.some(isSliver)) return tiles;
    restSize += kept.pop().size;
  }
  return [];
}

/** Rough width of a label, to decide what fits in a tile without measuring hundreds of them. */
const textWidth = (text) => text.length * 7.2;

function Tile({ item, x, y, width, height, mode, nested, onOpen }) {
  const color = getColor(item, mode);
  const size = formatSize(item.size);
  const isParent = !nested && item.hasTiles;
  const large = width > 180 && height > 120;
  const showName = width > 48 && height > 32;
  // A parent has its size beside the name, so the name comes first when both do not fit.
  const showSize = isParent
    ? width > textWidth(item.name) + textWidth(size) + 28
    : width > textWidth(size) + 18 && height > 54;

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
              className={`min-w-0 max-w-full truncate ${nested ? "" : "font-semibold"}`}
            >
              {item.name}
            </span>
          )}
          {showSize && (
            <span
              className={`shrink-0 whitespace-nowrap ${
                isParent
                  ? "text-app-muted"
                  : large
                    ? "text-2xl font-semibold tracking-tight"
                    : "font-medium"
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

  const everythingElse = {
    name: "Smaller items",
    path: `${view.path}|more`,
    size: 0,
    category: "other",
    tier: null,
    children: [],
    isRest: true,
  };
  const tiles = fitTiles(view.items, everythingElse, {
    x: -GAP / 2,
    y: -GAP / 2,
    width: box.width + GAP,
    height: box.height + GAP,
  })
    .map(inset)
    .flatMap((tile) => {
      const { item, x, y, width, height } = tile;
      if (item.children.length === 0 || width < 90 || height < 80)
        return [tile];
      const listed = item.children.reduce((sum, child) => sum + child.size, 0);
      const rest = {
        name: "Smaller items",
        path: `${item.path}|more`,
        size: item.size - listed,
        category: item.category,
        tier: item.tier,
        opens: item,
      };
      const inner = fitTiles(item.children, rest, {
        x: x + GAP,
        y: y + HEADER,
        width: width - GAP * 2,
        height: height - HEADER - GAP,
      }).map((child) => ({ ...inset(child), nested: true }));
      return [{ ...tile, item: { ...item, hasTiles: true } }, ...inner];
    });

  const shown = tiles.filter((tile) => !tile.nested && !tile.item.isRest);
  const hidden = box.width > 0 ? view.items.length - shown.length : 0;

  return (
    <>
      <div ref={ref} className="relative min-h-[20rem] flex-1">
        {tiles.map((tile) => (
          <Tile
            key={tile.item.path}
            {...tile}
            mode={mode}
            onOpen={tile.item.isRest ? onShowAll : onOpen}
          />
        ))}
      </div>
      <Flex align="center" justify="between" className="min-h-9">
        <Legend items={view.items} mode={mode} />
        {hidden > 0 && (
          <Button
            variant="flat"
            className="-mr-3 shrink-0 !font-normal !text-app-muted hover:!text-app-text"
            onClick={onShowAll}
          >
            {hidden.toLocaleString()} smaller {hidden === 1 ? "item" : "items"}{" "}
            in List
          </Button>
        )}
      </Flex>
    </>
  );
}
