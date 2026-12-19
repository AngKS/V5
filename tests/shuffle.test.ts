import { test } from "node:test";
import assert from "node:assert/strict";
import { planShuffle } from "../src/lib/shuffle";
import {
  blocks,
  catalog,
  original,
  restoreView,
  type View,
} from "../src/lib/view-plan";
import { localSurface } from "../src/lib/needle-routing";

test("the panda can start an unpinned Explore edition without a question", () => {
  const { start, next } = planShuffle(original, 390, 820, () => 0);
  assert.equal(start.layout, 3);
  assert.equal(next.pinned, undefined);
  assert.equal(original.layout, -1);
  assert.ok(blocks(next).length > 0);
  assert.ok(localSurface(next).answer);
});
test("every puzzle frame is a permutation, and the saved A2UI order always has a different lead", () => {
  for (const layout of [0, 1, 2, 3]) {
    const view: View = {
      layout,
      pinned: true,
      project: 1,
      focus: 2,
      spotlight: "sundown",
      matches: ["repo.Layer"],
      stories: [2, 1],
      order: ["Sources", "CaseStudy"],
    };
    const before = structuredClone(view);
    for (const [width, height] of [
      [320, 600],
      [835, 960],
      [1440, 900],
    ]) {
      for (const chance of [0, 0.25, 0.51, 0.9999]) {
        const { frames, next, columns } = planShuffle(
          view,
          width,
          height,
          () => chance,
        );
        assert.deepEqual(view, before);
        assert.deepEqual(frames[0], blocks(view));
        assert.deepEqual(frames.at(-1), blocks(next));
        assert.notEqual(blocks(next)[0], blocks(view)[0]);
        for (const frame of frames)
          assert.deepEqual([...frame].sort(), blocks(view).sort());
        frames[0].forEach((name, i) => {
          assert.equal(
            Math.floor(i / columns),
            Math.floor(frames[1].indexOf(name) / columns),
          );
          assert.equal(
            frames[1].indexOf(name) % columns,
            frames[2].indexOf(name) % columns,
          );
        });
        assert.deepEqual(next, { ...view, order: frames.at(-1) });
        const surface = localSurface(next);
        assert.deepEqual(blocks(surface.view), blocks(next));
        assert.deepEqual(restoreView(JSON.stringify(next)), next);
      }
    }
  }
});
test("the full set of eligible panels can shuffle with each other component as a lead", () => {
  for (const matches of [
    ["cv.1"],
    ["note.lychee-storage", "note.service-forms", "note.snap-and-solve"],
  ]) {
    const view: View = {
      layout: 0,
      project: 0,
      focus: -1,
      order: [...catalog],
      matches,
    };
    const eligible = blocks(view);
    const leads = new Set<string>();
    for (let i = 0; i < eligible.length - 1; i++) {
      const { next } = planShuffle(
        view,
        1280,
        900,
        () => (i + 0.5) / (eligible.length - 1),
      );
      const result = localSurface(next);
      assert.ok(result.answer.length);
      leads.add(blocks(result.view)[0]);
    }
    assert.deepEqual(leads, new Set(eligible.slice(1)));
  }
});
