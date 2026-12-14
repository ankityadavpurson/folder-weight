import { Chip } from "xedonium/Chip";
import { Flex } from "xedonium/Flex";
import { CATEGORIES, KEEP, TIERS } from "./categories";

/** What the treemap colours mean. Only lists the ones on screen. */
export default function Legend({ items, mode }) {
  const shown = items.flatMap((item) => [item, ...item.children]);
  const entries =
    mode === "cleanup"
      ? [TIERS.safe, TIERS.review, KEEP]
      : Object.entries(CATEGORIES)
          .filter(([key]) => shown.some((item) => item.category === key))
          .map(([, category]) => category);
  const hatched = mode === "category" && shown.some((item) => item.tier);

  return (
    <Flex gap={4} wrap>
      {entries.map(({ label, color }) => (
        <Chip
          key={label}
          className="!border-0 !bg-transparent !font-normal !text-app-soft [&>span]:!px-0"
          leading={
            <span className="h-2.5 w-2.5" style={{ background: color }} />
          }
        >
          {label}
        </Chip>
      ))}
      {hatched && (
        <Chip
          className="!border-0 !bg-transparent !font-normal !text-app-soft [&>span]:!px-0"
          leading={
            <span
              className="h-2.5 w-2.5"
              style={{
                background:
                  "repeating-linear-gradient(135deg, transparent 0 2px, currentColor 2px 3px)",
              }}
            />
          }
        >
          Can be cleaned up
        </Chip>
      )}
    </Flex>
  );
}
