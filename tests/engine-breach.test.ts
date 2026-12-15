import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { engineStations } from "../src/content/engine";
import {
  createFactoryAssetStore,
  prepareFactoryAsset,
  type FactoryAsset,
  type FactoryVariant,
} from "../src/lib/engine-assets";

async function parse(name: string) {
  const bytes = await readFile(`public/models/${name}.glb`);
  return new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
}

test("breach GLB preserves anchors, authored colors, geometry and all six animated nodes after batching", async () => {
  const [normal, breach] = await Promise.all([
    parse("engine-room"),
    parse("engine-room-breach"),
  ]);
  const materialSnapshots = new Map<THREE.Material, object>();
  breach.scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials)
        materialSnapshots.set(material, material.toJSON());
    }
  });
  assert.equal(materialSnapshots.size, 13);
  const asset = prepareFactoryAsset(
    breach.scene,
    "breach",
    engineStations,
    breach.animations,
  );
  const base = prepareFactoryAsset(
    normal.scene,
    "normal",
    engineStations,
    normal.animations,
  );
  for (const { id } of engineStations) {
    assert.ok(
      asset.anchors
        .get(id)!
        .getWorldPosition(new THREE.Vector3())
        .distanceTo(
          base.anchors.get(id)!.getWorldPosition(new THREE.Vector3()),
        ) < 0.0001,
      id,
    );
  }
  for (const name of ["egg_noodles", "egg_crane", "egg_panda"])
    assert.ok(asset.root.getObjectByName(name), name);
  let meshes = 0,
    triangles = 0;
  const geometries = new Set<THREE.BufferGeometry>();
  asset.root.traverse((object) => {
    if (object instanceof THREE.Mesh) geometries.add(object.geometry);
  });
  asset.root.traverseVisible((object) => {
    if (!(object instanceof THREE.Mesh) || object.userData.decorative) return;
    meshes++;
    triangles +=
      (object.geometry.index?.count ??
        object.geometry.attributes.position.count) / 3;
  });
  assert.equal(triangles, 74_003);
  assert.ok(meshes <= 24, `render meshes: ${meshes}`);
  for (const active of [true, false, true]) {
    asset.applyTheme(active);
    for (const [material, original] of materialSnapshots) {
      const expected = { ...original };
      if (
        material instanceof THREE.MeshStandardMaterial &&
        [
          "breach_core_cyan",
          "breach_signal_cyan",
          "breach_fault_magenta",
        ].includes(material.name)
      ) {
        assert.ok(
          material.emissiveIntensity > 1 && material.emissiveIntensity <= 3,
        );
        Object.assign(expected, {
          emissiveIntensity: material.emissiveIntensity,
        });
      }
      assert.deepEqual(material.toJSON(), expected, material.name);
    }
  }
  const energy = asset.root.getObjectByName("breach_energy");
  assert.ok(energy instanceof THREE.Mesh);
  assert.ok(energy.geometry instanceof THREE.InstancedBufferGeometry);
  assert.equal(energy.geometry.instanceCount, 12);
  assert.equal(
    (energy.geometry.index!.count / 3) * energy.geometry.instanceCount,
    24,
  );
  assert.equal(energy.castShadow, false);
  assert.equal(energy.receiveShadow, false);
  assert.ok(energy.material instanceof THREE.ShaderMaterial);
  assert.equal(energy.material.depthTest, true);
  assert.equal(energy.material.depthWrite, false);
  assert.equal(energy.material.uniforms.time.value, 0);
  asset.updateEffects!(0.5);
  assert.equal(energy.material.uniforms.time.value, 0.5);
  asset.updateEffects!(120);
  assert.equal(energy.material.uniforms.time.value, 0.5);
  const hits: THREE.Intersection[] = [];
  energy.raycast(new THREE.Raycaster(), hits);
  assert.equal(hits.length, 0, "glow must not intercept picking");
  assert.equal(base.root.getObjectByName("breach_energy"), undefined);
  assert.equal(base.updateEffects, undefined);
  assert.equal(breach.animations[0].duration, 8);
  assert.equal(breach.animations[0].tracks.length, 9);
  const names = [
    "ai_rotor",
    "delivery_fan_a",
    "delivery_fan_b",
    "fx_code_tools_a",
    "fx_code_writing_a",
    "fx_code_writing_b",
  ];
  const nodes = names.map((name) => asset.root.getObjectByName(name)!);
  asset.mixer!.setTime(0);
  const transforms = nodes.map((node) => {
    let visible = 0;
    node.traverseVisible((child) => {
      if (child instanceof THREE.Mesh) visible++;
    });
    assert.ok(visible, node.name);
    node.updateMatrix();
    return node.matrix.clone();
  });
  asset.mixer!.update(1);
  nodes.forEach((node, i) => {
    node.updateMatrix();
    assert.notDeepEqual(
      node.matrix.elements,
      transforms[i].elements,
      node.name,
    );
  });
  asset.mixer!.update(7);
  nodes.forEach((node, i) => {
    node.updateMatrix();
    node.matrix.elements.forEach((value, j) =>
      assert.ok(
        Math.abs(value - transforms[i].elements[j]) < 0.0001,
        node.name,
      ),
    );
  });
  let released = 0;
  for (const geometry of geometries)
    geometry.addEventListener("dispose", () => released++);
  asset.dispose();
  asset.dispose();
  assert.equal(
    released,
    geometries.size,
    "all original and batch geometries released exactly once",
  );
  base.dispose();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function fakeAsset(variant: FactoryVariant) {
  let released = 0;
  return {
    variant,
    root: new THREE.Group(),
    groups: new Map(),
    anchors: new Map(),
    rotors: [],
    applyTheme: () => {},
    releaseGpu: () => {},
    dispose: () => {
      released++;
    },
    get released() {
      return released;
    },
  } satisfies FactoryAsset & { released: number };
}
const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

test("late breach completion cannot undo restore; cached toggles do not reload assets", async () => {
  const normal = deferred<FactoryAsset>(),
    breach = deferred<FactoryAsset>();
  const requests: FactoryVariant[] = [],
    displayed: FactoryVariant[] = [];
  const base = fakeAsset("normal"),
    alternate = fakeAsset("breach");
  const store = createFactoryAssetStore({
    load: (variant) => {
      requests.push(variant);
      return variant === "normal" ? normal.promise : breach.promise;
    },
    activate: (asset) => displayed.push(asset.variant as FactoryVariant),
    unavailable: () => assert.fail("usable fallback"),
  });
  store.select("normal");
  normal.resolve(base);
  await flush();
  store.select("breach");
  store.select("normal");
  breach.resolve(alternate);
  await flush();
  assert.deepEqual(displayed, ["normal"]);
  for (let i = 0; i < 5; i++) {
    store.select("breach");
    store.select("normal");
  }
  assert.deepEqual(requests, ["normal", "breach"]);
  assert.equal(displayed.length, 11);
  store.dispose();
  assert.equal(base.released, 1);
  assert.equal(alternate.released, 1);
});

test("failed alternate keeps the base and retries on the next breach entry", async () => {
  let tries = 0;
  const displayed: string[] = [];
  const store = createFactoryAssetStore({
    load: async (variant) => {
      if (variant === "breach" && ++tries === 1)
        throw new Error("unavailable GLB");
      return fakeAsset(variant);
    },
    activate: (asset) => displayed.push(asset.variant),
    unavailable: () => assert.fail("optional asset must not disable scene"),
  });
  store.select("breach");
  await flush();
  assert.deepEqual(displayed, ["normal"]);
  store.select("normal");
  store.select("breach");
  await flush();
  assert.deepEqual(displayed, ["normal", "breach"]);
  store.dispose();
});

test("navigation aborts pending loads and disposes late assets without activating them", async () => {
  const pending = deferred<FactoryAsset>();
  let signal: AbortSignal | undefined;
  const asset = fakeAsset("normal");
  const store = createFactoryAssetStore({
    load: (_, input) => {
      signal = input;
      return pending.promise;
    },
    activate: () => assert.fail("unmounted"),
    unavailable: () => assert.fail("unmounted"),
  });
  store.select("normal");
  store.dispose();
  assert.ok(signal?.aborted);
  pending.resolve(asset);
  await flush();
  assert.equal(asset.released, 1);
});

test("invalid interaction contract releases parsed mesh resources", () => {
  const root = new THREE.Group();
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardMaterial();
  let geometries = 0,
    materials = 0;
  geometry.addEventListener("dispose", () => geometries++);
  material.addEventListener("dispose", () => materials++);
  root.add(new THREE.Mesh(geometry, material));
  assert.throws(
    () => prepareFactoryAsset(root, "breach", engineStations),
    /interaction contract/,
  );
  assert.equal(geometries, 1);
  assert.equal(materials, 1);
});
