import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { EngineStation } from "@/content/engine";

// Loaded only when the authored model is absent or cannot be read.
export function createFallbackFactory(stations: EngineStation[]) {
  const materials = {
    ivory: new THREE.MeshStandardMaterial({ color: 0xede8d8, roughness: 0.7 }),
    dark: new THREE.MeshStandardMaterial({
      color: 0x263c3e,
      roughness: 0.65,
      metalness: 0.2,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x90a5a0,
      roughness: 0.55,
      metalness: 0.3,
    }),
    floor: new THREE.MeshStandardMaterial({ color: 0xc8ccc0, roughness: 0.95 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x0751b5, roughness: 0.55 }),
    teal: new THREE.MeshStandardMaterial({ color: 0x4c9087, roughness: 0.65 }),
    amber: new THREE.MeshStandardMaterial({ color: 0xe5ad42, roughness: 0.6 }),
    red: new THREE.MeshStandardMaterial({ color: 0xcf6045, roughness: 0.7 }),
    lamp: new THREE.MeshStandardMaterial({
      color: 0xa8ead0,
      emissive: 0x42b999,
      emissiveIntensity: 0.6,
    }),
  };
  type Paint = keyof typeof materials;
  for (const [name, material] of Object.entries(materials))
    material.name = name;
  const root = new THREE.Group();
  root.name = "engine_room";
  const environment = new THREE.Group();
  environment.name = "environment";
  root.add(environment);
  const groups = new Map<string, THREE.Group>();
  const anchors = new Map<string, THREE.Object3D>();
  const rotors: THREE.Group[] = [];
  const disposableGeometry = new Set<THREE.BufferGeometry>();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const cylinders = new Map<number, THREE.CylinderGeometry>();
  disposableGeometry.add(unitBox);

  function mesh(
    parent: THREE.Group,
    geometry: THREE.BufferGeometry,
    paint: Paint,
    x: number,
    y: number,
    z: number,
  ) {
    const object = new THREE.Mesh(geometry, materials[paint]);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function box(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    paint: Paint,
  ) {
    const object = mesh(parent, unitBox, paint, x, y, z);
    object.scale.set(w, h, d);
    return object;
  }
  function cylinder(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    radius: number,
    height: number,
    paint: Paint,
    sides = 16,
  ) {
    if (!cylinders.has(sides)) {
      const geometry = new THREE.CylinderGeometry(1, 1, 1, sides);
      cylinders.set(sides, geometry);
      disposableGeometry.add(geometry);
    }
    const object = mesh(parent, cylinders.get(sides)!, paint, x, y, z);
    object.scale.set(radius, height, radius);
    return object;
  }
  function rod(
    parent: THREE.Group,
    from: number[],
    to: number[],
    radius: number,
    paint: Paint,
  ) {
    const a = new THREE.Vector3(...from),
      b = new THREE.Vector3(...to);
    const direction = b.clone().sub(a);
    const center = a.clone().add(b).multiplyScalar(0.5);
    const object = cylinder(
      parent,
      center.x,
      center.y,
      center.z,
      radius,
      direction.length(),
      paint,
      8,
    );
    object.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    return object;
  }
  function pipe(
    parent: THREE.Group,
    points: number[][],
    paint: Paint = "teal",
    radius = 0.08,
  ) {
    for (let i = 1; i < points.length; i++)
      rod(parent, points[i - 1], points[i], radius, paint);
    for (const [x, y, z] of points.slice(1, -1))
      cylinder(parent, x, y, z, radius * 1.25, radius * 2.5, paint, 8);
  }
  function feet(
    parent: THREE.Group,
    width: number,
    depth: number,
    height = 0.32,
  ) {
    for (const x of [-width / 2, width / 2])
      for (const z of [-depth / 2, depth / 2]) {
        box(parent, x, height / 2, z, 0.18, height, 0.18, "dark");
        box(parent, x, 0.08, z, 0.32, 0.1, 0.32, "steel");
      }
  }
  function panel(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    width = 0.7,
  ) {
    box(parent, x, y, z, width, 0.55, 0.14, "dark");
    box(
      parent,
      x - width * 0.1,
      y + 0.08,
      z + 0.08,
      width * 0.6,
      0.19,
      0.025,
      "teal",
    );
    for (let i = 0; i < 3; i++) {
      const lamp = cylinder(
        parent,
        x - width / 3 + (i * width) / 3,
        y - 0.14,
        z + 0.09,
        0.035,
        0.03,
        i === 2 ? "red" : "lamp",
        8,
      );
      lamp.rotation.x = Math.PI / 2;
    }
  }
  function vent(
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    count = 5,
  ) {
    for (let i = 0; i < count; i++)
      box(parent, x, y + i * 0.105, z, width, 0.035, 0.035, "dark");
  }
  function conveyor(parent: THREE.Group, z: number, length: number, y = 0.6) {
    box(parent, 0, y, z, length, 0.22, 0.95, "dark");
    for (const side of [-0.52, 0.52])
      box(parent, 0, y + 0.06, z + side, length + 0.15, 0.2, 0.09, "steel");
    for (let x = -length / 2 + 0.12; x < length / 2; x += 0.22) {
      const roller = cylinder(parent, x, y + 0.13, z, 0.08, 0.88, "steel", 10);
      roller.rotation.x = Math.PI / 2;
    }
    for (const x of [-length / 2 + 0.2, length / 2 - 0.2])
      for (const d of [-0.35, 0.35])
        box(parent, x, y / 2, z + d, 0.13, y, 0.13, "dark");
  }
  function fan(parent: THREE.Group, x: number, y: number, z: number) {
    const back = cylinder(parent, x, y, z, 0.29, 0.08, "dark");
    back.rotation.x = Math.PI / 2;
    const rotor = new THREE.Group();
    rotor.position.set(x, y, z + 0.07);
    rotor.userData.animated = true;
    parent.add(rotor);
    for (let i = 0; i < 4; i++) {
      const blade = box(rotor, 0, 0, 0, 0.1, 0.47, 0.035, "steel");
      blade.rotation.z = (i * Math.PI) / 4;
    }
    rotors.push(rotor);
  }

  // Foundations, floor joints, service pipe runs and safety railings.
  box(environment, 0, -0.43, 0, 15.2, 0.3, 12, "dark");
  box(environment, 0, -0.18, 0, 15, 0.3, 11.8, "floor");
  for (let x = -6; x <= 6; x += 2)
    box(environment, x, -0.019, 0, 0.018, 0.008, 11.7, "steel");
  for (let z = -5; z <= 5; z += 2)
    box(environment, 0, -0.018, z, 14.9, 0.008, 0.018, "steel");
  for (const z of [-1.6, 2]) {
    pipe(
      environment,
      [
        [-6.8, 0.13, z],
        [6.8, 0.13, z],
      ],
      "teal",
      0.07,
    );
    for (const x of [-4.3, 0, 4.3])
      pipe(
        environment,
        [
          [x, 0.13, z],
          [x, 0.13, z - 1.1],
        ],
        "teal",
        0.06,
      );
  }
  pipe(
    environment,
    [
      [-6.8, 0.13, -4.4],
      [-6.8, 0.13, 4.4],
      [6.8, 0.13, 4.4],
      [6.8, 0.13, -4.4],
    ],
    "amber",
    0.055,
  );
  for (let x = -7; x <= 7; x += 1) {
    box(environment, x, 0.42, -5.6, 0.055, 0.84, 0.055, "amber");
    box(
      environment,
      x,
      -0.41,
      5.98,
      0.48,
      0.13,
      0.025,
      x % 2 ? "amber" : "ivory",
    );
  }
  for (const y of [0.42, 0.85])
    rod(environment, [-7, y, -5.6], [7, y, -5.6], 0.045, "amber");
  for (const x of [-7, 7]) {
    for (let z = -5.6; z < 5.5; z += 1.4)
      box(environment, x, 0.37, z, 0.05, 0.74, 0.05, "amber");
    rod(environment, [x, 0.75, -5.6], [x, 0.75, 5.3], 0.035, "amber");
  }

  for (const station of stations) {
    const g = new THREE.Group();
    g.name = `station_${station.id}`;
    g.userData.stationId = station.id;
    g.position.set(station.position[0], 0, station.position[1]);
    groups.set(station.id, g);
    root.add(g);
    box(g, 0, 0.04, 0, 3.35, 0.1, 2.7, "steel");
    box(g, 0, 0.1, 0, 3.23, 0.04, 2.58, "floor");
    // Low corner blocks and fasteners give each assembly a physical mounting.
    for (const x of [-1.5, 1.5])
      for (const z of [-1.15, 1.15])
        cylinder(g, x, 0.15, z, 0.055, 0.05, "dark", 6);
    const anchor = new THREE.Object3D();
    anchor.name = `anchor_${station.id}`;
    anchor.position.set(0, station.height + 0.28, 0);
    g.add(anchor);
    anchors.set(station.id, anchor);

    switch (station.id) {
      case "design": {
        feet(g, 2.4, 1.3, 1);
        box(g, 0, 1, 0, 2.8, 0.16, 1.7, "ivory");
        box(g, -0.25, 1.1, 0.1, 1.35, 0.02, 1.05, "blue");
        for (let i = 0; i < 4; i++)
          box(
            g,
            -0.6 + i * 0.23,
            1.13,
            0.3,
            0.15,
            0.02,
            0.42,
            i % 2 ? "ivory" : "amber",
          );
        box(g, 0, 1.65, -0.65, 2.5, 0.95, 0.12, "dark");
        for (let i = 0; i < 3; i++)
          box(
            g,
            -0.8 + i * 0.8,
            1.65,
            -0.57,
            0.62,
            0.66,
            0.025,
            i === 1 ? "blue" : "ivory",
          );
        cylinder(g, 0.95, 1.3, 0.3, 0.18, 0.35, "amber");
        rod(g, [-1.1, 1.1, -0.2], [-1.1, 2.1, -0.2], 0.045, "steel");
        rod(g, [-1.1, 2.1, -0.2], [-0.6, 2.1, 0.1], 0.045, "steel");
        box(g, -0.55, 2.05, 0.15, 0.4, 0.08, 0.3, "amber");
        break;
      }
      case "render": {
        conveyor(g, 0.25, 3.2, 0.72);
        for (const x of [-1.05, 1.05]) {
          box(g, x, 1.6, -0.35, 0.42, 2.8, 0.7, "blue");
          box(g, x, 0.22, -0.35, 0.75, 0.2, 1, "dark");
        }
        box(g, 0, 2.95, -0.35, 2.6, 0.55, 0.95, "blue");
        cylinder(g, 0, 2.5, -0.35, 0.22, 0.55, "steel");
        box(g, 0, 2.15, -0.35, 1.65, 0.25, 1, "ivory");
        box(g, 0, 1.22, -0.35, 1.65, 0.14, 1.15, "amber");
        box(g, 0, 1.4, -0.35, 0.9, 0.22, 0.62, "ivory");
        panel(g, 1.05, 1.95, 0.09, 0.6);
        vent(g, 0, 2.8, 0.15, 1.3, 3);
        pipe(
          g,
          [
            [-1.2, 0.5, -0.9],
            [-1.2, 3.25, -0.9],
            [0.4, 3.25, -0.9],
            [0.4, 2.8, -0.9],
          ],
          "teal",
        );
        break;
      }
      case "delivery": {
        for (const x of [-0.67, 0.67]) {
          box(g, x, 1.6, 0, 1.1, 2.95, 1.45, "ivory");
          box(g, x, 1.65, 0.74, 0.94, 2.55, 0.08, "dark");
          for (let i = 0; i < 6; i++) {
            box(g, x, 0.65 + i * 0.34, 0.81, 0.8, 0.24, 0.12, "steel");
            box(
              g,
              x - 0.28,
              0.65 + i * 0.34,
              0.88,
              0.06,
              0.045,
              0.02,
              i % 2 ? "amber" : "lamp",
            );
            box(g, x + 0.12, 0.65 + i * 0.34, 0.88, 0.3, 0.025, 0.02, "dark");
          }
          fan(g, x, 2.75, 0.8);
          box(g, x, 0.2, 0, 1.2, 0.2, 1.6, "dark");
        }
        pipe(
          g,
          [
            [-0.7, 3.15, 0],
            [-0.7, 3.35, -0.9],
            [1.2, 3.35, -0.9],
            [1.2, 0.2, -0.9],
          ],
          "teal",
          0.11,
        );
        break;
      }
      case "writing": {
        for (const x of [-0.7, 0.7]) {
          feet(g, 2.3, 1.4, 0.4);
          cylinder(g, x, 1.2, -0.2, 0.54, 1.65, "ivory");
          for (const y of [0.5, 1.95])
            cylinder(g, x, y, -0.2, 0.57, 0.12, "teal");
          cylinder(g, x, 2.08, -0.2, 0.24, 0.2, "steel");
          rod(g, [x, 0.65, 0.35], [x, 1.75, 0.35], 0.04, "dark");
          pipe(
            g,
            [
              [x, 2.15, -0.2],
              [x, 2.5, -0.2],
              [x + 0.4, 2.5, -0.2],
            ],
            "teal",
          );
        }
        conveyor(g, 0.95, 2.5, 0.45);
        for (let i = 0; i < 3; i++)
          box(g, -0.8 + i * 0.75, 0.67, 0.95, 0.48, 0.12, 0.65, "ivory");
        panel(g, 1.3, 1.35, 0.35, 0.5);
        break;
      }
      case "archive": {
        box(g, -0.55, 1, -0.35, 1.55, 1.75, 1, "ivory");
        for (let i = 0; i < 4; i++) {
          box(
            g,
            -0.55,
            0.4 + i * 0.4,
            0.18,
            1.4,
            0.33,
            0.06,
            i === 2 ? "blue" : "steel",
          );
          box(g, -0.55, 0.4 + i * 0.4, 0.24, 0.3, 0.045, 0.09, "dark");
        }
        box(g, 0.7, 0.65, 0.3, 0.95, 1, 1.1, "teal");
        for (let i = 0; i < 5; i++)
          box(
            g,
            0.7,
            1.2 + i * 0.055,
            0.3,
            0.72,
            0.035,
            0.9,
            i === 4 ? "amber" : "ivory",
          );
        for (let i = 0; i < 4; i++)
          box(
            g,
            -1.04 + i * 0.33,
            2,
            -0.35,
            0.23,
            0.35,
            0.6,
            i === 2 ? "blue" : "dark",
          );
        break;
      }
      case "security": {
        conveyor(g, 0.25, 3, 0.4);
        for (const x of [-0.8, 0.8]) box(g, x, 1.4, 0, 0.24, 2.4, 1, "amber");
        box(g, 0, 2.5, 0, 1.85, 0.3, 1.1, "amber");
        for (const x of [-0.65, 0.65])
          box(g, x, 1.5, 0.05, 0.04, 1.3, 0.5, "teal");
        box(g, 0, 0.83, 0.25, 0.55, 0.5, 0.58, "blue");
        box(g, 1.25, 0.75, -0.65, 0.5, 1.2, 0.5, "ivory");
        panel(g, 1.25, 1.4, -0.4, 0.5);
        rod(g, [-1.35, 0.15, 1], [-1.35, 1.3, 1], 0.09, "dark");
        box(g, -0.65, 1.25, 1, 1.5, 0.13, 0.13, "amber");
        break;
      }
      case "github": {
        conveyor(g, 0.5, 3.2);
        for (let i = 0; i < 3; i++) {
          box(g, -1 + i, 1, 0.5, 0.6, 0.5, 0.65, i === 1 ? "blue" : "ivory");
          box(g, -1 + i, 1.02, 0.83, 0.26, 0.2, 0.02, "dark");
        }
        cylinder(g, 0, 0.5, -0.7, 0.45, 0.7, "dark");
        cylinder(g, 0, 0.92, -0.7, 0.4, 0.2, "amber");
        rod(g, [0, 1, -0.7], [-0.5, 1.8, -0.7], 0.16, "amber");
        rod(g, [-0.5, 1.8, -0.7], [0.4, 2, 0.1], 0.13, "amber");
        rod(g, [0.4, 2, 0.1], [0.4, 1.6, 0.1], 0.09, "dark");
        for (const x of [0.22, 0.58])
          box(g, x, 1.52, 0.1, 0.07, 0.25, 0.15, "steel");
        break;
      }
      case "ai": {
        feet(g, 1.4, 1.4, 0.4);
        cylinder(g, 0, 1.3, 0, 0.8, 1.9, "teal", 24);
        for (const y of [0.4, 0.65, 2.05, 2.3])
          cylinder(g, 0, y, 0, 0.87, 0.13, "ivory", 24);
        cylinder(g, 0, 2.45, 0, 0.5, 0.2, "dark");
        cylinder(g, 0, 2.65, 0, 0.2, 0.2, "amber");
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          rod(
            g,
            [Math.cos(a) * 0.82, 0.5, Math.sin(a) * 0.82],
            [Math.cos(a) * 0.82, 2.2, Math.sin(a) * 0.82],
            0.035,
            "dark",
          );
        }
        panel(g, 0, 1.4, 0.85);
        pipe(
          g,
          [
            [0.65, 1.8, 0],
            [1.3, 1.8, 0],
            [1.3, 0.4, 0],
            [1.3, 0.4, 1],
          ],
          "amber",
          0.1,
        );
        box(g, -1.1, 0.5, 0, 0.55, 0.55, 0.8, "ivory");
        fan(g, -1.1, 0.5, 0.4);
        break;
      }
      case "tools": {
        feet(g, 2.4, 1, 0.8);
        box(g, 0, 1, 0, 2.75, 0.6, 1.4, "ivory");
        box(g, 0, 1.34, 0, 2.55, 0.1, 1.2, "dark");
        for (let i = 0; i < 10; i++)
          cylinder(
            g,
            -0.95 + (i % 5) * 0.47,
            1.42,
            -0.3 + Math.floor(i / 5) * 0.55,
            0.1,
            0.06,
            i < 5 ? "teal" : "amber",
            8,
          );
        box(g, 0.65, 1.7, -0.55, 1.1, 0.6, 0.15, "dark");
        box(g, 0.65, 1.7, -0.46, 0.9, 0.4, 0.025, "teal");
        pipe(
          g,
          [
            [-0.9, 1.4, 0.3],
            [-0.9, 1.55, 0.65],
            [-0.1, 1.55, 0.65],
            [-0.1, 1.4, 0.3],
          ],
          "blue",
          0.04,
        );
        vent(g, 0, 0.85, 0.72, 1.5, 3);
        break;
      }
    }
  }

  // Merge static geometry by material within each station, retaining raycast IDs.
  // This avoids hundreds of draw calls while preserving independently selectable machines.
  function mergeStatic(group: THREE.Group) {
    const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const meshes: THREE.Mesh[] = [];
    group.updateMatrixWorld(true);
    const inverse = group.matrixWorld.clone().invert();
    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      let ancestor: THREE.Object3D | null = object;
      while (ancestor && ancestor !== group) {
        if (ancestor.userData.animated) return;
        ancestor = ancestor.parent;
      }
      const geometry = object.geometry.clone();
      geometry.applyMatrix4(inverse.clone().multiply(object.matrixWorld));
      const material = object.material as THREE.Material;
      const bucket = buckets.get(material) ?? [];
      bucket.push(geometry);
      buckets.set(material, bucket);
      meshes.push(object);
    });
    for (const object of meshes) object.removeFromParent();
    for (const [material, geometries] of buckets) {
      const geometry = mergeGeometries(geometries, false);
      for (const item of geometries) item.dispose();
      if (!geometry) continue;
      disposableGeometry.add(geometry);
      const combined = new THREE.Mesh(geometry, material);
      combined.castShadow = true;
      combined.receiveShadow = true;
      group.add(combined);
    }
  }
  mergeStatic(environment);
  for (const group of groups.values()) mergeStatic(group);
  return {
    root,
    rotors,
    dispose() {
      for (const geometry of disposableGeometry) geometry.dispose();
      for (const material of Object.values(materials)) material.dispose();
    },
  };
}
