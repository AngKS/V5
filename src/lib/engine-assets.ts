import * as THREE from "three";
import { batchFactoryMeshes } from "./engine-batching";
import { createBreachEffects } from "./engine-breach-effects";
import { createFactoryMaterials } from "./engine-materials";
import type { EngineStation } from "../content/engine";

export type FactoryVariant = "normal" | "breach";
export type FactoryAsset = {
  root: THREE.Group;
  variant: FactoryVariant | "fallback";
  groups: Map<string, THREE.Object3D>;
  anchors: Map<string, THREE.Object3D>;
  mixer?: THREE.AnimationMixer;
  rotors: THREE.Group[];
  applyTheme: (active: boolean) => void;
  updateEffects?: (dt: number) => void;
  releaseGpu: () => void;
  dispose: () => void;
};

function disposeRoot(root: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}

// Takes ownership, including cleanup if the interaction contract is invalid.
export function prepareFactoryAsset(
  root: THREE.Group,
  variant: FactoryAsset["variant"],
  stations: EngineStation[],
  animations: THREE.AnimationClip[] = [],
  fallback?: { rotors: THREE.Group[]; dispose: () => void },
): FactoryAsset {
  const groups = new Map<string, THREE.Object3D>();
  const anchors = new Map<string, THREE.Object3D>();
  const surfaces = createFactoryMaterials();
  let mixer: THREE.AnimationMixer | undefined;
  let disposeBatches: (() => void) | undefined;
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    mixer?.stopAllAction();
    mixer?.uncacheRoot(root);
    disposeBatches?.();
    surfaces.clear();
    if (fallback) fallback.dispose();
    else disposeRoot(root);
  };
  try {
    for (const { id } of stations) {
      const group = root.getObjectByName(`station_${id}`);
      const anchor = root.getObjectByName(`anchor_${id}`);
      if (!group || !anchor)
        throw new Error("Invalid factory interaction contract");
      group.userData.stationId = id;
      groups.set(id, group);
      anchors.set(id, anchor);
    }
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      object.geometry.computeBoundingBox();
    });
    const clip = animations.find((item) => item.name === "FactoryIdle");
    if (clip) {
      mixer = new THREE.AnimationMixer(root);
      mixer.clipAction(clip).play();
    }
    root.updateMatrixWorld(true);
    disposeBatches = batchFactoryMeshes(root, animations);
    const effects =
      variant === "breach" ? createBreachEffects(root) : undefined;
    // Preserve authored colors; breach effects boost only selected emissive gains.
    if (variant !== "breach") surfaces.register(root);
    return {
      root,
      variant,
      groups,
      anchors,
      mixer,
      rotors: fallback?.rotors ?? [],
      updateEffects: effects?.update,
      applyTheme: (active) => {
        if (variant !== "breach") surfaces.apply(active);
      },
      // Dispose GPU allocations while retaining CPU geometry for a cached return.
      // Three.js uploads them again when this root is reattached.
      releaseGpu: () => disposeRoot(root),
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

export async function loadFactoryAsset(
  url: string,
  variant: FactoryVariant,
  stations: EngineStation[],
  signal: AbortSignal,
) {
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(15_000)]);
  const [{ GLTFLoader }, bytes] = await Promise.all([
    import("three/addons/loaders/GLTFLoader.js"),
    fetch(url, { signal: requestSignal }).then((response) => {
      if (!response.ok)
        throw new Error(`Factory asset: HTTP ${response.status}`);
      return response.arrayBuffer();
    }),
  ]);
  requestSignal.throwIfAborted();
  const gltf = await new GLTFLoader().parseAsync(
    bytes,
    url.slice(0, url.lastIndexOf("/") + 1),
  );
  if (signal.aborted) {
    disposeRoot(gltf.scene);
    signal.throwIfAborted();
  }
  return prepareFactoryAsset(gltf.scene, variant, stations, gltf.animations);
}

// At most two prepared assets. Only the selected asset is attached/rendered.
// Pending loads are shared; late results follow the latest theme, never the
// theme at request time. Failed optional loads can retry on the next entry.
export function createFactoryAssetStore({
  load,
  activate,
  unavailable,
}: {
  load: (variant: FactoryVariant, signal: AbortSignal) => Promise<FactoryAsset>;
  activate: (asset: FactoryAsset) => void;
  unavailable: () => void;
}) {
  const abort = new AbortController();
  const assets = new Map<FactoryVariant, FactoryAsset>();
  const pending = new Set<FactoryVariant>();
  let desired: FactoryVariant = "normal";
  let current: FactoryAsset | undefined;
  function show() {
    const next = assets.get(desired) ?? assets.get("normal");
    if (!next || next === current || abort.signal.aborted) return;
    current = next;
    activate(next);
  }
  function request(variant: FactoryVariant) {
    if (assets.has(variant) || pending.has(variant)) return;
    pending.add(variant);
    void load(variant, abort.signal)
      .then((asset) => {
        if (abort.signal.aborted) asset.dispose();
        else {
          assets.set(variant, asset);
          show();
        }
      })
      .catch(() => {
        if (!abort.signal.aborted && variant === "normal" && !current)
          unavailable();
      })
      .finally(() => pending.delete(variant));
  }
  return {
    select(variant: FactoryVariant) {
      if (abort.signal.aborted) return;
      desired = variant;
      request("normal");
      if (variant === "breach") request("breach");
      show();
    },
    dispose() {
      abort.abort();
      for (const asset of assets.values()) asset.dispose();
      assets.clear();
      current = undefined;
    },
  };
}
