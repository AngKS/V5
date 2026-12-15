import * as THREE from "three";

// A single small instanced draw, without textures, lights or a bloom framebuffer.
// Centers are local to the exported engine_room root (+Y up).
export function createBreachEffects(root: THREE.Group) {
  const gains: Record<string, number> = {
    breach_core_cyan: 2.8,
    breach_signal_cyan: 1.9,
    breach_fault_magenta: 1.5,
  };
  const tuned = new Set<THREE.Material>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      if (
        !(material instanceof THREE.MeshStandardMaterial) ||
        tuned.has(material)
      )
        continue;
      tuned.add(material);
      if (gains[material.name])
        material.emissiveIntensity = gains[material.name];
    }
  });

  // x, y, z, width, height, glyph (0 = glow), phase, magenta, opacity.
  // The reactor is the focal point; other stations get smaller accents.
  const patches = [
    [-0.1, 1.12, 4.4, 2.15, 1.65, 0, 0, 0, 0.48],
    [-0.2, 1.65, 3.9, 1.65, 0.72, 0, 0.2, 0, 0.36],
    [0.52, 0.3, 4.15, 1.0, 0.58, 0, 0.4, 1, 0.28],
    [0.65, 1.26, 4.2, 0.48, 0.38, 1, 0.18, 0, 0.95],
    [0.9, 1.5, 3.85, 0.5, 0.4, 2, 0.42, 0, 0.9],
    [0.58, 1.95, 3.85, 0.44, 0.36, 3, 0.68, 0, 0.9],
    [0.9, 0.82, 4.0, 0.4, 0.32, 2, 0.84, 1, 0.8],
    [-3.25, 1.35, 0.2, 0.86, 1.0, 0, 0.2, 0, 0.26],
    [-3.15, 1.4, 0.38, 0.36, 0.3, 2, 0.3, 0, 0.85],
    [-3.3, 1.8, 0.2, 0.32, 0.27, 1, 0.75, 0, 0.8],
    [5.75, 1.03, 3.65, 0.8, 0.8, 0, 0.4, 0, 0.24],
    [5.78, 1.2, 3.7, 0.36, 0.3, 3, 0.48, 0, 0.85],
  ];
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0],
      3,
    ),
  );
  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2),
  );
  geometry.setAttribute(
    "center",
    new THREE.InstancedBufferAttribute(
      new Float32Array(patches.flatMap((p) => p.slice(0, 3))),
      3,
    ),
  );
  geometry.setAttribute(
    "size",
    new THREE.InstancedBufferAttribute(
      new Float32Array(patches.flatMap((p) => p.slice(3, 5))),
      2,
    ),
  );
  geometry.setAttribute(
    "effect",
    new THREE.InstancedBufferAttribute(
      new Float32Array(patches.flatMap((p) => p.slice(5, 9))),
      4,
    ),
  );
  geometry.instanceCount = patches.length;
  const time = { value: 0 };
  const material = new THREE.ShaderMaterial({
    name: "breach_local_energy",
    uniforms: { time },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    vertexShader: `
      uniform float time;
      attribute vec3 center;
      attribute vec2 size;
      attribute vec4 effect;
      varying vec2 vUv;
      varying vec4 vEffect;
      void main() {
        vUv = uv;
        vEffect = effect;
        vec3 origin = center;
        if (effect.x > 0.5) {
          float travel = fract(time * 0.25 + effect.y);
          origin.y += (travel - 0.5) * 0.65;
          vEffect.w *= sin(travel * 3.141593);
        } else {
          vEffect.w *= 0.9 + 0.1 * sin(time * 1.047198 + effect.y * 6.283185);
        }
        vec4 view = modelViewMatrix * vec4(origin, 1.0);
        view.xy += position.xy * size;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec4 vEffect;
      float line(vec2 p, vec2 a, vec2 b) {
        vec2 edge = b - a;
        return length(p - a - edge * clamp(dot(p - a, edge) / dot(edge, edge), 0.0, 1.0));
      }
      void main() {
        vec2 p = vUv - 0.5;
        float alpha;
        if (vEffect.x < 0.5) {
          float falloff = max(0.0, 1.0 - dot(p * 2.0, p * 2.0));
          alpha = falloff * falloff * falloff;
        } else {
          float d;
          if (vEffect.x < 1.5) {
            // 01, drawn as geometry in the fragment shader.
            vec2 zero = abs(p - vec2(-0.16, 0.0));
            d = abs(max(zero.x / 0.1, zero.y / 0.23) - 1.0) * 0.1;
            d = min(d, line(p, vec2(0.16, -0.23), vec2(0.16, 0.23)));
          } else if (vEffect.x < 2.5) {
            // Paired angular brackets.
            vec2 q = abs(p);
            d = line(q, vec2(0.13, 0.0), vec2(0.3, 0.22));
          } else {
            // =>
            d = min(line(p, vec2(-0.3, -0.09), vec2(-0.05, -0.09)),
                    line(p, vec2(-0.3, 0.09), vec2(-0.05, 0.09)));
            d = min(d, line(vec2(p.x, abs(p.y)), vec2(0.3, 0.0), vec2(0.1, 0.22)));
          }
          float core = 1.0 - smoothstep(0.012, 0.035, d);
          float halo = 1.0 - smoothstep(0.025, 0.13, d);
          alpha = core * 0.8 + halo * 0.2;
        }
        alpha *= vEffect.w;
        if (alpha < 0.003) discard;
        // Linear colors; output conversion preserves saturated cyan/magenta.
        vec3 color = mix(vec3(0.08, 0.78, 1.0), vec3(1.0, 0.08, 0.48), vEffect.z);
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "breach_energy";
  mesh.userData.decorative = true;
  mesh.frustumCulled = false; // Shader billboards have per-instance centers.
  mesh.raycast = () => {}; // No obstruction of station picking or framing.
  root.add(mesh);
  return {
    update(dt: number) {
      time.value = (time.value + dt) % 120;
    },
  };
}
