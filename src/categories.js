// Colours come from Xedonium's chart palette and theme tokens, so they follow the light and dark themes.
const NEUTRAL = "rgb(var(--color-app-muted))";

export const CATEGORIES = {
  projects: { label: "Projects", color: "#8b5cf6" },
  documents: { label: "Documents & media", color: "#f59e0b" },
  models: { label: "AI models", color: "#ec4899" },
  tools: { label: "Developer tools", color: "#06b6d4" },
  system: { label: "Apps & system", color: "#3b82f6" },
  other: { label: "Other", color: NEUTRAL },
};

export const TIERS = {
  safe: {
    label: "Safe to remove",
    tone: "success",
    color: "rgb(var(--color-status-success))",
  },
  review: {
    label: "Review first",
    tone: "warning",
    color: "rgb(var(--color-status-warning))",
  },
};

export const KEEP = { label: "Not recommended", color: NEUTRAL };

/** Colour of an item in the given mode: by what it is, or by whether it can be cleaned up. */
export function getColor(item, mode) {
  if (mode === "cleanup") return (TIERS[item.tier] ?? KEEP).color;
  return CATEGORIES[item.category].color;
}
