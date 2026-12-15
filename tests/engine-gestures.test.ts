import assert from "node:assert/strict";
import test from "node:test";
import { FactoryPointerGesture } from "../src/lib/engine-gestures";

const pointer = (pointerId = 1, clientX = 100, clientY = 100) => ({
  pointerId,
  clientX,
  clientY,
  button: 0,
});

test("a machine tap survives small movement; a returned drag never becomes a tap", () => {
  const gesture = new FactoryPointerGesture();
  gesture.down(pointer());
  assert.equal(gesture.up(pointer(1, 103, 102)), true);
  gesture.down(pointer());
  gesture.move(pointer(1, 140));
  gesture.move(pointer());
  assert.equal(gesture.up(pointer()), false);
  gesture.down(pointer());
  assert.equal(gesture.up(pointer(1, 200)), false);
});

test("pinching, right-drag, modified pan and cancelled pointers never pick a station", () => {
  const gesture = new FactoryPointerGesture();
  gesture.down(pointer());
  gesture.down(pointer(2, 200));
  assert.equal(gesture.up(pointer(2, 200)), false);
  assert.equal(gesture.up(pointer()), false);
  for (const extra of [
    { button: 2 },
    { shiftKey: true },
    { ctrlKey: true },
    { metaKey: true },
  ]) {
    gesture.down({ ...pointer(), ...extra });
    assert.equal(gesture.up({ ...pointer(), ...extra }), false);
  }
  gesture.down(pointer());
  gesture.cancel(1);
  assert.equal(gesture.up(pointer()), false);
  gesture.down(pointer());
  assert.equal(gesture.up(pointer()), true);
});
