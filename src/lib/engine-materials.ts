import * as THREE from "three";

type Surface = {
  color: number;
  emissive?: number;
  intensity?: number;
  metalness?: number;
  roughness?: number;
};
const palette: Record<string, Surface> = {
  ivory_enamel: { color: 0x294451, metalness: 0.55, roughness: 0.44 },
  charcoal_metal: { color: 0x101e2b, metalness: 0.65, roughness: 0.4 },
  rubber_black: { color: 0x080e16 },
  concrete: { color: 0x192d39, roughness: 0.85 },
  concrete_dark: { color: 0x0c1722 },
  cobalt_enamel: { color: 0x164a76, metalness: 0.5, roughness: 0.35 },
  teal_paint: { color: 0x247b8e, emissive: 0x125868, intensity: 0.45 },
  ochre_paint: { color: 0x66c9db, emissive: 0x298fa9, intensity: 0.4 },
  vermilion_paint: { color: 0xb94089, emissive: 0xff50b8, intensity: 0.65 },
  steel: { color: 0x7296a8, metalness: 0.65, roughness: 0.35 },
  lamp_green: { color: 0xa6f5ff, emissive: 0x69e4ff, intensity: 2 },
  lamp_amber: { color: 0xffacd9, emissive: 0xff70ce, intensity: 1.4 },
  paper: { color: 0x6e9caa, emissive: 0x143e48, intensity: 0.2 },
};
const aliases: Record<string, string> = {
  ivory: "ivory_enamel",
  dark: "charcoal_metal",
  floor: "concrete",
  blue: "cobalt_enamel",
  teal: "teal_paint",
  amber: "ochre_paint",
  red: "vermilion_paint",
  lamp: "lamp_green",
};

/** Reversible material edits only: no scene, geometry, camera or mixer changes. */
export function createFactoryMaterials() {
  const originals = new Map<
    THREE.MeshStandardMaterial,
    {
      color: THREE.Color;
      emissive: THREE.Color;
      intensity: number;
      metalness: number;
      roughness: number;
    }
  >();
  return {
    register(root: THREE.Object3D) {
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          if (
            !(material instanceof THREE.MeshStandardMaterial) ||
            originals.has(material)
          )
            continue;
          originals.set(material, {
            color: material.color.clone(),
            emissive: material.emissive.clone(),
            intensity: material.emissiveIntensity,
            metalness: material.metalness,
            roughness: material.roughness,
          });
        }
      });
    },
    apply(breach: boolean) {
      for (const [material, original] of originals) {
        material.color.copy(original.color);
        material.emissive.copy(original.emissive);
        material.emissiveIntensity = original.intensity;
        material.metalness = original.metalness;
        material.roughness = original.roughness;
        if (!breach) continue;
        const surface = palette[aliases[material.name] ?? material.name];
        // Unknown future model materials keep their authored appearance.
        if (!surface) continue;
        material.color.setHex(surface.color);
        material.emissive.setHex(surface.emissive ?? 0);
        material.emissiveIntensity = surface.intensity ?? 0;
        material.metalness = surface.metalness ?? original.metalness;
        material.roughness = surface.roughness ?? original.roughness;
      }
    },
    clear() {
      originals.clear();
    },
  };
}
