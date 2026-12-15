import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Batch render geometry while retaining the authored hierarchy for picking and framing. */
export function batchFactoryMeshes(
  root: THREE.Group,
  animations: THREE.AnimationClip[] = [],
) {
  const animated = new Set<THREE.Object3D>();
  for (const clip of animations) {
    for (const track of clip.tracks) {
      const { nodeName } = THREE.PropertyBinding.parseTrackName(track.name);
      const node = THREE.PropertyBinding.findNode(root, nodeName);
      // Unknown animation bindings are safer left unbatched.
      if (!(node instanceof THREE.Object3D)) return () => {};
      animated.add(node);
    }
  }
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map<string, THREE.Mesh[]>();
  root.traverse((object) => {
    if (
      !(object instanceof THREE.Mesh) ||
      object instanceof THREE.SkinnedMesh ||
      object instanceof THREE.InstancedMesh ||
      Array.isArray(object.material) ||
      object.material.transparent ||
      object.geometry.groups.length ||
      Object.keys(object.geometry.morphAttributes).length
    )
      return;
    for (
      let parent: THREE.Object3D | null = object;
      parent;
      parent = parent.parent
    ) {
      if (!parent.visible || animated.has(parent) || parent.userData.animated)
        return;
      if (parent === root) break;
    }
    if (object.matrixWorld.determinant() <= 0) return;
    const attributes = (
      Object.entries(object.geometry.attributes) as [
        string,
        THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
      ][]
    )
      .map(
        ([name, attribute]) =>
          `${name}:${attribute.array.constructor.name}:${attribute.itemSize}:${attribute.normalized}`,
      )
      .sort()
      .join("|");
    const key = `${object.material.uuid}:${Boolean(object.geometry.index)}:${object.castShadow}:${object.receiveShadow}:${attributes}`;
    const bucket = buckets.get(key) ?? [];
    bucket.push(object);
    buckets.set(key, bucket);
  });
  const batches: THREE.Mesh[] = [];
  const originals: THREE.Mesh[] = [];
  for (const meshes of buckets.values()) {
    if (meshes.length < 2) continue;
    const geometries = meshes.map((mesh) =>
      mesh.geometry
        .clone()
        .applyMatrix4(inverse.clone().multiply(mesh.matrixWorld)),
    );
    const geometry = mergeGeometries(geometries, false);
    for (const item of geometries) item.dispose();
    if (!geometry) continue;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const batch = new THREE.Mesh(geometry, meshes[0].material);
    batch.name = `render_batch_${(meshes[0].material as THREE.Material).name}`;
    batch.castShadow = meshes[0].castShadow;
    batch.receiveShadow = meshes[0].receiveShadow;
    // Raycaster still visits the hidden originals, which retain stationId ancestry.
    batch.raycast = () => {};
    batches.push(batch);
    root.add(batch);
    for (const mesh of meshes) {
      mesh.visible = false;
      originals.push(mesh);
    }
  }
  return () => {
    for (const mesh of originals) mesh.visible = true;
    for (const batch of batches) {
      batch.removeFromParent();
      batch.geometry.dispose();
    }
  };
}
