"use client";

import { useLayoutEffect, useRef } from "react";
import type { planShuffle } from "@/lib/shuffle";

export type Puzzle = ReturnType<typeof planShuffle> & { complete: () => void };

// The grid keeps its real section nodes. Only their screen positions change
// during the puzzle, so incomplete moves never enter history or analytics.
export function usePuzzle(puzzle: Puzzle | null) {
  const grid = useRef<HTMLDivElement>(null);
  const previous = useRef(false);
  useLayoutEffect(() => {
    const board = grid.current;
    if (!board) return;
    const tiles = Array.from(board.children) as HTMLElement[];
    if (!puzzle) {
      if (
        previous.current &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        tiles.slice(0, 3).forEach((tile, index) =>
          tile.animate(
            [
              { opacity: 0, translate: "0 18px" },
              { opacity: 1, translate: "0 0" },
            ],
            {
              duration: 270,
              delay: index * 35,
              fill: "backwards",
              easing: "ease-out",
            },
          ),
        );
      }
      previous.current = false;
      return;
    }
    previous.current = true;
    const { frames, complete } = puzzle;
    const positions = tiles.map((tile) => [tile.offsetLeft, tile.offsetTop]);
    const animations = tiles.map((tile, index) => {
      const name = frames[0][index];
      const points = frames.map((order) => {
        const [x, y] = positions[order.indexOf(name)];
        return {
          translate:
            x - positions[index][0] + "px " + (y - positions[index][1]) + "px",
          easing: "cubic-bezier(.3,.03,.15,1)",
        };
      });
      return tile.animate(
        [
          {
            ...points[0],
            opacity: 0,
            scale: 0.66,
            rotate: index % 2 ? "4deg" : "-4deg",
            offset: 0,
          },
          { ...points[0], opacity: 1, scale: 1, rotate: "0deg", offset: 0.15 },
          { ...points[1], offset: 0.38 },
          { ...points[2], offset: 0.61 },
          { ...points[3], scale: 1, opacity: 1, offset: 0.88 },
          {
            ...points[3],
            scale: frames[3][0] === name ? 1.03 : 0.94,
            opacity: frames[3][0] === name ? 1 : 0.72,
            offset: 1,
          },
        ],
        { duration: 1440, fill: "both" },
      );
    });
    let active = true;
    const finish = () => {
      if (active) {
        active = false;
        complete();
      }
    };
    // A change of viewport invalidates the measured tile positions.
    window.addEventListener("resize", finish);
    void Promise.allSettled(animations.map((a) => a.finished)).then(finish);
    return () => {
      active = false;
      window.removeEventListener("resize", finish);
      animations.forEach((a) => a.cancel());
    };
  }, [puzzle]);
  return grid;
}
