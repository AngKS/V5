import assert from "node:assert/strict";
import test from "node:test";
import { OrthographicCamera } from "three";
import {
  createFactoryControls,
  setFactoryNavigation,
} from "../src/lib/engine-controls";
import { createFactoryFlick } from "../src/lib/engine-flick";

function setup() {
  const document = Object.assign(new EventTarget(), {
    defaultView: new EventTarget(),
  });
  const surface = Object.assign(new EventTarget(), {
    ownerDocument: document,
    style: { touchAction: "", cursor: "" },
    clientWidth: 1280,
    clientHeight: 720,
    setPointerCapture() {},
    releasePointerCapture() {},
    getBoundingClientRect: () => ({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    }),
  });
  const camera = new OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
  camera.position.set(16, 17.7, 16);
  const controls = createFactoryControls(
    camera,
    surface as unknown as HTMLElement,
  );
  let allowed = true,
    starts = 0;
  const flick = createFactoryFlick(
    controls,
    surface as unknown as HTMLElement,
    {
      canSpin: () => allowed,
      onSpin: () => {
        starts++;
      },
    },
  );
  // Same cancellation and listener ordering as the scene, using real OrbitControls.
  controls.addEventListener("start", flick.stop);
  function pointer(
    type: string,
    x: number,
    time: number,
    extra: Record<string, unknown> = {},
  ) {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerId: 1,
      pointerType: "mouse",
      pageX: x,
      pageY: 300,
      clientX: x,
      clientY: 300,
      button: 0,
      ...extra,
    });
    Object.defineProperty(event, "timeStamp", { value: time });
    (type === "pointerdown" || type === "pointercancel"
      ? surface
      : document
    ).dispatchEvent(event);
  }
  function fling(direction = 1, extra = {}) {
    pointer("pointerdown", 300, 0, extra);
    pointer("pointermove", 300 + direction * 80, 30, extra);
    pointer("pointermove", 300 + direction * 160, 60, extra);
    pointer("pointerup", 300 + direction * 180, 75, extra);
  }
  return {
    camera,
    controls,
    flick,
    pointer,
    fling,
    document,
    setAllowed(value: boolean) {
      allowed = value;
    },
    starts: () => starts,
    dispose() {
      flick.dispose();
      controls.dispose();
    },
  };
}

test("mouse and one-finger flicks coast in either direction, preserving tilt and target", () => {
  for (const pointerType of ["mouse", "touch"])
    for (const direction of [-1, 1]) {
      const env = setup();
      try {
        env.fling(direction, { pointerType });
        assert.equal(env.flick.active, true);
        assert.equal(env.starts(), 1);
        const angle = env.controls.getAzimuthalAngle();
        const tilt = env.controls.getPolarAngle();
        const target = env.controls.target.clone();
        env.flick.step(1 / 60);
        const delta = env.controls.getAzimuthalAngle() - angle;
        assert.ok(Math.sign(delta) === -direction);
        assert.ok(Math.abs(delta) <= 8 / 60);
        assert.ok(Math.abs(env.controls.getPolarAngle() - tilt) < 1e-8);
        assert.ok(env.controls.target.distanceTo(target) < 1e-8);
        for (let frame = 0; frame < 240; frame++) env.flick.step(1 / 60);
        assert.equal(env.flick.active, false);
        const stopped = env.camera.position.clone();
        env.flick.step(1);
        assert.ok(env.camera.position.distanceTo(stopped) < 1e-8);
      } finally {
        env.dispose();
      }
    }
});

test("momentum decays consistently at 30, 60 and 120 Hz", () => {
  const positions = [30, 60, 120].map((fps) => {
    const env = setup();
    try {
      env.fling();
      for (let frame = 0; frame < fps; frame++) env.flick.step(1 / fps);
      return env.camera.position.clone();
    } finally {
      env.dispose();
    }
  });
  assert.ok(positions[0].distanceTo(positions[1]) < 1e-8);
  assert.ok(positions[0].distanceTo(positions[2]) < 1e-8);
});

test("taps, slow drags, vertical swipes and a held release never launch a spin", () => {
  for (const [distance, moveTime, releaseTime, dy] of [
    [4, 30, 40, 0],
    [180, 2000, 2010, 0],
    [30, 50, 60, 180],
    [180, 60, 300, 0],
  ]) {
    const env = setup();
    try {
      env.pointer("pointerdown", 300, 0);
      env.pointer("pointermove", 300 + distance, moveTime, {
        clientY: 300 + dy,
        pageY: 300 + dy,
      });
      env.pointer("pointerup", 300 + distance, releaseTime, {
        clientY: 300 + dy,
        pageY: 300 + dy,
      });
      assert.equal(env.flick.active, false);
      assert.equal(env.starts(), 0);
    } finally {
      env.dispose();
    }
  }
});

test("pan modes, modified drags, pinch gestures and cancellation never fling", () => {
  for (const extra of [
    { button: 2 },
    { shiftKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
  ]) {
    const env = setup();
    try {
      env.fling(1, extra);
      assert.equal(env.flick.active, false);
    } finally {
      env.dispose();
    }
  }
  const env = setup();
  try {
    setFactoryNavigation(env.controls, "pan");
    env.fling();
    assert.equal(env.flick.active, false);
    env.fling(1, { pointerType: "touch" });
    assert.equal(env.flick.active, false);
    setFactoryNavigation(env.controls, "orbit");
    env.pointer("pointerdown", 300, 0, { pointerType: "touch" });
    env.pointer("pointerdown", 400, 10, { pointerType: "touch", pointerId: 2 });
    env.pointer("pointermove", 500, 30, { pointerType: "touch", pointerId: 2 });
    env.pointer("pointerup", 500, 40, { pointerType: "touch", pointerId: 2 });
    env.pointer("pointermove", 500, 60, { pointerType: "touch" });
    env.pointer("pointerup", 500, 70, { pointerType: "touch" });
    assert.equal(env.flick.active, false);
    env.pointer("pointerdown", 300, 100);
    env.pointer("pointermove", 500, 140);
    env.pointer("pointercancel", 500, 150);
    env.pointer("pointerup", 500, 160);
    assert.equal(env.flick.active, false);
    env.fling();
    assert.equal(
      env.flick.active,
      true,
      "cancelled pointers must not poison the next gesture",
    );
  } finally {
    env.dispose();
  }
});

test("new input, disabled motion, blur, explicit reset and disposal stop momentum", () => {
  const env = setup();
  try {
    env.fling();
    env.pointer("pointerdown", 300, 100);
    assert.equal(env.flick.active, false);
    env.pointer("pointerup", 300, 110);
    env.setAllowed(false);
    env.fling();
    assert.equal(env.flick.active, false);
    env.setAllowed(true);
    env.fling();
    env.setAllowed(false);
    env.flick.step(1 / 60);
    assert.equal(env.flick.active, false);
    env.setAllowed(true);
    env.fling();
    env.document.defaultView.dispatchEvent(new Event("blur"));
    assert.equal(env.flick.active, false);
    env.fling();
    env.flick.stop();
    assert.equal(env.flick.active, false);
    env.fling();
    env.flick.dispose();
    const before = env.camera.position.clone();
    env.flick.step(1 / 60);
    assert.ok(before.distanceTo(env.camera.position) < 1e-8);
    const starts = env.starts();
    env.fling();
    assert.equal(
      env.starts(),
      starts,
      "disposed listeners must not start a new animation",
    );
  } finally {
    env.dispose();
  }
});
