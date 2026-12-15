import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { engineStations } from "../src/content/engine";
import { factoryView } from "../src/lib/engine-camera";
import { createFactoryMaterials } from "../src/lib/engine-materials";
import { batchFactoryMeshes } from "../src/lib/engine-batching";
import { createFallbackFactory } from "../src/lib/engine-fallback";

async function loadFactory(name = "engine-room") {
  const bytes = await readFile(`public/models/${name}.glb`);
  const manifest = JSON.parse(
    await readFile(`public/models/${name}.manifest.json`, "utf8"),
  );
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  gltf.scene.updateMatrixWorld(true);
  return { ...gltf, bytes, manifest };
}

function near(actual: number[], expected: number[], label: string) {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, index) =>
    assert.ok(Math.abs(value - expected[index]) < 0.001, label),
  );
}

test("authored GLB loads with the station contract and published asset metrics", async () => {
  const { scene, bytes, manifest } = await loadFactory();
  assert.equal(bytes.length, manifest.counts.glbBytes);
  assert.ok(bytes.length < 5_000_000);
  const bounds = new THREE.Box3().setFromObject(scene);
  near(bounds.min.toArray(), manifest.boundingBox.min, "minimum bounds");
  near(bounds.max.toArray(), manifest.boundingBox.max, "maximum bounds");
  let primitives = 0;
  let triangles = 0;
  const materials = new Set<THREE.Material>();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    primitives++;
    triangles +=
      (object.geometry.index?.count ??
        object.geometry.attributes.position.count) / 3;
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material])
      materials.add(material);
  });
  assert.equal(primitives, manifest.counts.drawCalls);
  assert.equal(triangles, manifest.counts.triangles);
  assert.equal(materials.size, manifest.counts.materials);
  assert.ok(primitives < 100 && triangles <= 100_000);
  assert.deepEqual(
    [...materials].map((material) => material.name).sort(),
    [...manifest.materials].sort(),
  );
  for (const station of engineStations) {
    const exported = manifest.stations.find(
      (item: { id: string }) => item.id === station.id,
    );
    assert.ok(exported, `${station.id}: manifest entry`);
    const group = scene.getObjectByName(exported.group);
    const anchor = scene.getObjectByName(exported.anchor);
    assert.ok(group && anchor, `${station.id}: required nodes`);
    assert.equal(group.userData.stationId, station.id);
    near(
      anchor.getWorldPosition(new THREE.Vector3()).toArray(),
      exported.anchorPosition,
      `${station.id}: anchor`,
    );
    near(
      group.getWorldPosition(new THREE.Vector3()).toArray(),
      exported.groupPosition,
      `${station.id}: origin`,
    );
  }
});

for (const model of ["engine-room", "engine-room-breach"])
  test(`${model}: all nine batched machines retain visible raycast targets in the app overview`, async () => {
    const { scene, animations } = await loadFactory(model);
    const restore = batchFactoryMeshes(scene, animations);
    const width = 1280;
    const height = 720;
    const pose = factoryView(width, height, Math.PI / 4);
    const camera = new THREE.OrthographicCamera(
      (-pose.span * width) / height / 2,
      (pose.span * width) / height / 2,
      pose.span / 2,
      -pose.span / 2,
      0.1,
      100,
    );
    camera.position
      .setFromSphericalCoords(
        Math.hypot(22, 17),
        Math.atan2(22, 17),
        Math.PI / 4,
      )
      .add(new THREE.Vector3(...pose.target));
    camera.lookAt(new THREE.Vector3(...pose.target));
    camera.updateMatrixWorld(true);
    const raycaster = new THREE.Raycaster();
    for (const { id } of engineStations) {
      const bounds = new THREE.Box3().setFromObject(
        scene.getObjectByName(`station_${id}`)!,
      );
      const screenBounds = new THREE.Box2();
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) {
            const point = new THREE.Vector3(x, y, z).project(camera);
            screenBounds.expandByPoint(new THREE.Vector2(point.x, point.y));
          }
      let hits = 0;
      for (let row = 1; row < 8; row++) {
        for (let column = 1; column < 8; column++) {
          const point = new THREE.Vector2(
            THREE.MathUtils.lerp(
              screenBounds.min.x,
              screenBounds.max.x,
              column / 8,
            ),
            THREE.MathUtils.lerp(
              screenBounds.min.y,
              screenBounds.max.y,
              row / 8,
            ),
          );
          raycaster.setFromCamera(point, camera);
          let object: THREE.Object3D | null =
            raycaster.intersectObject(scene, true)[0]?.object ?? null;
          while (object && !object.userData.stationId) object = object.parent;
          if (object?.userData.stationId === id) hits++;
        }
      }
      assert.ok(
        hits >= 3,
        `${id}: needs a visible, independently clickable surface (found ${hits})`,
      );
    }
    restore();
  });

test("FactoryIdle animates its three rotors and loops without moving station anchors", async () => {
  const { scene, animations, manifest } = await loadFactory();
  const restore = batchFactoryMeshes(scene, animations);
  const clip = animations.find((item) => item.name === "FactoryIdle");
  assert.ok(clip);
  assert.equal(clip.duration, 4);
  assert.equal(clip.tracks.length, 3);
  const rotorNames: string[] = manifest.animations[0].targets;
  const rotors = rotorNames.map((name) => scene.getObjectByName(name)!);
  assert.ok(rotors.every(Boolean));
  for (const rotor of rotors) {
    let visible = 0;
    rotor.traverseVisible((object) => {
      if (object instanceof THREE.Mesh) visible++;
    });
    assert.ok(visible > 0, `${rotor.name}: animated geometry remains visible`);
  }
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(clip).play();
  mixer.update(0);
  const original = rotors.map((rotor) => rotor.quaternion.clone());
  const anchors = engineStations.map(({ id }) =>
    scene
      .getObjectByName(`anchor_${id}`)!
      .getWorldPosition(new THREE.Vector3()),
  );
  mixer.update(0.5);
  rotors.forEach((rotor, index) =>
    assert.ok(rotor.quaternion.angleTo(original[index]) > 0.1, rotor.name),
  );
  mixer.update(3.5);
  rotors.forEach((rotor, index) =>
    assert.ok(
      rotor.quaternion.angleTo(original[index]) < 0.001,
      `${rotor.name}: seamless loop`,
    ),
  );
  scene.updateMatrixWorld(true);
  engineStations.forEach(({ id }, index) =>
    near(
      scene
        .getObjectByName(`anchor_${id}`)!
        .getWorldPosition(new THREE.Vector3())
        .toArray(),
      anchors[index].toArray(),
      `${id}: stable anchor`,
    ),
  );
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  restore();
});

test("all authored materials support breach mode and restore the original GLB surfaces", async () => {
  const { scene } = await loadFactory();
  const originals = new Map<
    THREE.MeshStandardMaterial,
    ReturnType<THREE.MeshStandardMaterial["toJSON"]>
  >();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      assert.ok(material instanceof THREE.MeshStandardMaterial);
      originals.set(material, material.toJSON());
    }
  });
  const surfaces = createFactoryMaterials();
  surfaces.register(scene);
  surfaces.apply(true);
  for (const [material, original] of originals)
    assert.notEqual(material.color.getHex(), original.color, material.name);
  surfaces.apply(false);
  for (const [material, original] of originals)
    assert.deepEqual(material.toJSON(), original, material.name);
  surfaces.clear();
});

test("batching preserves all triangles and station bounds while reducing render primitives", async () => {
  const { scene, animations, manifest } = await loadFactory();
  const bounds = engineStations.map(({ id }) =>
    new THREE.Box3().setFromObject(scene.getObjectByName(`station_${id}`)!),
  );
  const restore = batchFactoryMeshes(scene, animations);
  let meshes = 0,
    triangles = 0;
  const batchGeometry: THREE.BufferGeometry[] = [];
  scene.traverseVisible((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    meshes++;
    triangles +=
      (object.geometry.index?.count ??
        object.geometry.attributes.position.count) / 3;
    if (object.name.startsWith("render_batch_"))
      batchGeometry.push(object.geometry);
  });
  assert.ok(meshes <= 20, `expected at most 20 render meshes, got ${meshes}`);
  assert.equal(triangles, manifest.counts.triangles);
  engineStations.forEach(({ id }, index) => {
    const actual = new THREE.Box3().setFromObject(
      scene.getObjectByName(`station_${id}`)!,
    );
    near(
      actual.min.toArray(),
      bounds[index].min.toArray(),
      `${id}: framing minimum`,
    );
    near(
      actual.max.toArray(),
      bounds[index].max.toArray(),
      `${id}: framing maximum`,
    );
  });
  let disposed = 0;
  batchGeometry.forEach((geometry) =>
    geometry.addEventListener("dispose", () => disposed++),
  );
  restore();
  assert.equal(disposed, batchGeometry.length);
  let restored = 0;
  scene.traverseVisible((object) => {
    if (object instanceof THREE.Mesh) restored++;
  });
  assert.equal(restored, manifest.counts.drawCalls);
});

test("procedural fallback remains selectable and keeps its fans after batching", () => {
  const fallback = createFallbackFactory(engineStations);
  const restore = batchFactoryMeshes(fallback.root);
  for (const { id } of engineStations) {
    assert.equal(
      fallback.root.getObjectByName(`station_${id}`)?.userData.stationId,
      id,
    );
    assert.ok(fallback.root.getObjectByName(`anchor_${id}`));
  }
  for (const rotor of fallback.rotors) {
    assert.ok(rotor.children.every((child) => child.visible));
  }
  restore();
  fallback.dispose();
});
