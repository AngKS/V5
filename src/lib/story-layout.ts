import type { Block } from "./view-plan";

// Pair neighbours only. Reading order, DOM order and the contents stay identical
// and OpenUI can keep mounted sections (and their interactive state) on moves.
export function storyColumns(order: Block[]) {
  const widths = order.map((): number => 12);
  for (let i = 0; i < order.length - 1; i++) {
    const first = order[i],
      second = order[i + 1];
    if (second === "Metrics" && (first === "Evidence" || first === "Career")) {
      widths[i] = 8;
      widths[++i] = 4;
    } else if (
      (first === "Contributions" && second === "Languages") ||
      (first === "Languages" && second === "Contributions")
    ) {
      widths[i] = 6;
      widths[++i] = 6;
    }
  }
  return widths;
}
