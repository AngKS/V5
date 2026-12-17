import { blocks, type Block, type View } from "./view-plan";

// Use Explore until the visitor chooses a profile. Existing answers retain
// their project and source references, even when those sections move.
export function planShuffle(
  view: View,
  width: number,
  height: number,
  random = Math.random,
) {
  const start: View =
    view.layout < 0
      ? {
          layout: 3,
          project: 0,
          focus: -1,
          order: ["Skills", "Leadership", "CaseStudy"],
        }
      : view;
  const before = blocks(start);
  const columns =
    width < 640 ? 2 : width > height * 1.3 || before.length > 12 ? 4 : 3;
  // Slide rows, then columns. Skip empty cells in the last row.
  function slide(order: Block[], vertical: boolean) {
    const result = order.slice();
    const count = vertical ? columns : Math.ceil(order.length / columns);
    for (let i = 0; i < count; i++) {
      const line = order
        .map((_, index) => index)
        .filter((index) =>
          vertical ? index % columns === i : Math.floor(index / columns) === i,
        );
      const direction = random() < 0.5 ? 1 : line.length - 1;
      line.forEach((index, j) => {
        result[index] = order[line[(j + direction) % line.length]];
      });
    }
    return result;
  }
  const across = slide(before, false);
  const down = slide(across, true);
  const after = before.slice();
  // Select a different lead, then uniformly shuffle the remaining slots.
  for (let i = 0; i < after.length - 1; i++) {
    const from = i === 0 ? 1 : i;
    const j = from + Math.floor(random() * (after.length - from));
    [after[i], after[j]] = [after[j], after[i]];
  }
  const next: View = { ...start, order: after };
  return { start, next, columns, frames: [before, across, down, after] };
}
