import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { createFactoryMaterials } from "../src/lib/engine-materials";

test("breach restores authored colors and PBR values across repeated toggles", () => {
  const theme = createFactoryMaterials();
  const material = new THREE.MeshStandardMaterial({
    name: "ivory_enamel",
    color: 0xede8d8,
    emissive: 0x123456,
    emissiveIntensity: 0.3,
    metalness: 0.17,
    roughness: 0.73,
  });
  const original = material.toJSON();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
  mesh.position.set(4.3, 0, -3.4);
  mesh.userData.stationId = "delivery";
  theme.register(mesh);
  for (let i = 0; i < 3; i++) {
    theme.apply(true);
    assert.notEqual(material.color.getHex(), original.color);
    // Re-registering after an asset refresh must not overwrite the baseline.
    theme.register(mesh);
    theme.apply(false);
    assert.deepEqual(material.toJSON(), original);
    assert.deepEqual(mesh.position.toArray(), [4.3, 0, -3.4]);
    assert.equal(mesh.userData.stationId, "delivery");
  }
});

test("late imported multi-material meshes receive breach and restore correctly", () => {
  const theme = createFactoryMaterials();
  const fallback = new THREE.MeshStandardMaterial({
    name: "lamp",
    emissive: 0x42b999,
  });
  theme.register(new THREE.Mesh(new THREE.BoxGeometry(), fallback));
  theme.apply(true);
  const lamp = new THREE.MeshStandardMaterial({
    name: "lamp_green",
    emissive: 0x42b999,
  });
  const unknown = new THREE.MeshStandardMaterial({
    name: "future_authored_surface",
    color: 0xfacade,
  });
  const original = unknown.toJSON();
  theme.register(new THREE.Mesh(new THREE.BoxGeometry(), [lamp, unknown]));
  theme.apply(true);
  assert.equal(lamp.emissive.getHex(), 0x69e4ff);
  assert.deepEqual(unknown.toJSON(), original);
  theme.apply(false);
  assert.equal(lamp.emissive.getHex(), 0x42b999);
  assert.equal(fallback.emissive.getHex(), 0x42b999);
  theme.clear();
  theme.apply(true);
  assert.equal(lamp.emissive.getHex(), 0x42b999);
});
