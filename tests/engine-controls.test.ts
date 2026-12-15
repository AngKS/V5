import assert from "node:assert/strict";
import test from "node:test";
import { OrthographicCamera } from "three";
import {
  createFactoryControls,
  setFactoryNavigation,
} from "../src/lib/engine-controls";

// An EventTarget surface lets the real OrbitControls pointer handlers run in
// Node; rendering and mouse/keyboard behavior are also checked in the browser.
function setup() {
  const document = new EventTarget();
  const surface = Object.assign(new EventTarget(), {
    ownerDocument: document,
    style: { touchAction: "", cursor: "" },
    clientWidth: 390,
    clientHeight: 540,
    setPointerCapture() {},
    releasePointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 540 }),
  });
  const camera = new OrthographicCamera(-10, 10, 14, -14, 0.1, 100);
  camera.position.set(16, 17.7, 16);
  const controls = createFactoryControls(
    camera,
    surface as unknown as HTMLElement,
  );
  controls.minZoom = 0.25;
  controls.maxZoom = 5;
  const touch = (type: string, id: number, x: number, y: number) => {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerId: id,
      pointerType: "touch",
      pageX: x,
      pageY: y,
      clientX: x,
      clientY: y,
      button: 0,
    });
    (type === "pointerdown" ? surface : document).dispatchEvent(event);
  };
  return { camera, controls, surface, touch };
}

test("one-finger orbit changes azimuth and tilt; pan mode translates without rotating", () => {
  const { controls, touch } = setup();
  try {
    const angle = controls.getAzimuthalAngle();
    const tilt = controls.getPolarAngle();
    touch("pointerdown", 1, 150, 300);
    touch("pointermove", 1, 210, 330);
    touch("pointerup", 1, 210, 330);
    assert.notEqual(controls.getAzimuthalAngle(), angle);
    assert.notEqual(controls.getPolarAngle(), tilt);
    setFactoryNavigation(controls, "pan");
    const target = controls.target.clone();
    const panAngle = controls.getAzimuthalAngle();
    touch("pointerdown", 2, 150, 300);
    touch("pointermove", 2, 210, 330);
    touch("pointerup", 2, 210, 330);
    assert.ok(controls.target.distanceTo(target) > 0.1);
    assert.ok(Math.abs(controls.getAzimuthalAngle() - panAngle) < 1e-8);
  } finally {
    controls.dispose();
  }
});

test("two-finger pinch zooms and parallel finger movement pans without scrolling the surface", () => {
  const { controls, camera, surface, touch } = setup();
  try {
    assert.equal(surface.style.touchAction, "none");
    touch("pointerdown", 1, 120, 300);
    touch("pointerdown", 2, 260, 300);
    touch("pointermove", 1, 90, 300);
    touch("pointermove", 2, 290, 300);
    assert.ok(camera.zoom > 1.2);
    const zoom = camera.zoom;
    const target = controls.target.clone();
    touch("pointermove", 1, 110, 280);
    touch("pointermove", 2, 310, 280);
    assert.ok(controls.target.distanceTo(target) > 0.1);
    assert.ok(Math.abs(camera.zoom - zoom) < 1e-8);
    touch("pointerup", 1, 110, 280);
    touch("pointerup", 2, 310, 280);
    controls.rotateUp(100);
    assert.ok(controls.getPolarAngle() >= controls.minPolarAngle - 1e-8);
    controls.rotateUp(-100);
    assert.ok(controls.getPolarAngle() <= controls.maxPolarAngle + 1e-8);
    controls.dollyIn(0.0001);
    assert.equal(camera.zoom, controls.maxZoom);
    controls.dollyOut(0.0001);
    assert.equal(camera.zoom, controls.minZoom);
  } finally {
    controls.dispose();
  }
  assert.equal(surface.style.touchAction, "");
});
