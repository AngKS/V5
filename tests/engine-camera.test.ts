import assert from "node:assert/strict";
import test from "node:test";
import { OrthographicCamera, Vector3 } from "three";
import { factoryView, ENGINE_POPUP_WIDTH } from "../src/lib/engine-camera";

function project(
  width: number,
  height: number,
  angle: number,
  bounds?: { center: [number, number, number]; size: [number, number, number] },
) {
  const pose = factoryView(width, height, angle, bounds);
  const aspect = width / height;
  const camera = new OrthographicCamera(
    (-pose.span * aspect) / 2,
    (pose.span * aspect) / 2,
    pose.span / 2,
    -pose.span / 2,
    0.1,
    100,
  );
  const [x, y, z] = pose.target;
  camera.position
    .setFromSphericalCoords(Math.hypot(22, 17), pose.polar, angle)
    .add(new Vector3(x, y, z));
  camera.lookAt(x, y, z);
  camera.updateMatrixWorld();
  return (point: number[]) => {
    const p = new Vector3(...point).project(camera);
    return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2 };
  };
}

test("focused machinery stays visible beside the popup across desktop shapes and rotations", () => {
  for (const [width, height] of [
    [1280, 720],
    [1061, 1194],
    [900, 600],
    [1920, 1080],
  ]) {
    for (const angle of [
      Math.PI / 4,
      Math.PI / 4 + Math.PI / 6,
      Math.PI * 1.25,
    ]) {
      for (const center of [
        [0, 1.7, -3.4],
        [4.3, 1.6, -3.4],
        [-4.3, 1.3, 3.8],
      ] as [number, number, number][]) {
        const bounds = {
          center,
          size: [3.5, 3.5, 2.8] as [number, number, number],
        };
        const screen = project(width, height, angle, bounds);
        for (const x of [-1, 1])
          for (const y of [-1, 1])
            for (const z of [-1, 1]) {
              const p = screen([
                center[0] + x * 1.75,
                center[1] + y * 1.75,
                center[2] + z * 1.4,
              ]);
              assert.ok(
                p.x > 20 && p.x < width - ENGINE_POPUP_WIDTH - 24,
                `popup overlap at ${width}×${height}: ${JSON.stringify(p)}`,
              );
              assert.ok(
                p.y > 70 && p.y < height - 65,
                `toolbar overlap: ${JSON.stringify(p)}`,
              );
            }
      }
    }
  }
});

test("mobile focus pans, zooms and tilts while fitting machinery clear of controls", () => {
  for (const [width, height] of [
    [320, 400],
    [390, 540],
    [768, 620],
    [844, 400],
  ]) {
    for (const angle of [Math.PI / 4, Math.PI * 1.25, 0]) {
      const bounds = {
        center: [4.3, 1.7, -3.4] as [number, number, number],
        size: [3.5, 3.5, 2.8] as [number, number, number],
      };
      const overview = factoryView(width, height, angle);
      const selected = factoryView(width, height, angle, bounds);
      assert.deepEqual(selected.target, bounds.center);
      assert.ok(selected.span < overview.span, "selection zooms in");
      assert.notEqual(selected.polar, overview.polar, "selection adjusts tilt");
      const screen = project(width, height, angle, bounds);
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          for (const z of [-1, 1]) {
            const p = screen([
              bounds.center[0] + x * 1.75,
              bounds.center[1] + y * 1.75,
              bounds.center[2] + z * 1.4,
            ]);
            assert.ok(
              p.x > 14 && p.x < width - 14,
              `${width}: horizontal crop`,
            );
            assert.ok(
              p.y > 78 && p.y < height - 65,
              `${width}: controls overlap`,
            );
          }
    }
  }
});

test("the desktop overview frames the complete floor and resets the camera target", () => {
  const screen = project(1280, 720, Math.PI / 4);
  for (const x of [-7.6, 7.6])
    for (const z of [-6, 6]) {
      const p = screen([x, -0.6, z]);
      assert.ok(p.x >= 0 && p.x <= 1280 && p.y >= 0 && p.y <= 720);
    }
  assert.deepEqual(factoryView(1280, 720, Math.PI / 4).target, [0, 0.7, 0]);
});
