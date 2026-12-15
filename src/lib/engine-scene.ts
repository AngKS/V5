import * as THREE from "three";
import {
  createFactoryAssetStore,
  loadFactoryAsset,
  prepareFactoryAsset,
  type FactoryAsset,
} from "@/lib/engine-assets";
import {
  createFactoryControls,
  setFactoryNavigation,
} from "@/lib/engine-controls";
import {
  factoryView,
  ENGINE_DEFAULT_POLAR,
  ENGINE_DESKTOP_WIDTH,
} from "@/lib/engine-camera";
import { FactoryPointerGesture } from "@/lib/engine-gestures";
import { createFactoryFlick } from "@/lib/engine-flick";
import type { EngineStation } from "@/content/engine";

export type EngineScene = {
  select: (id: string) => void;
  navigate: (mode: "orbit" | "pan") => void;
  zoom: (direction: number) => void;
  reset: () => void;
  pause: (paused: boolean) => void;
  breach: (active: boolean) => void;
  dispose: () => void;
};

type Options = {
  container: HTMLElement;
  markers: Map<string, HTMLButtonElement>;
  stations: EngineStation[];
  modelUrl?: string;
  breachModelUrl?: string;
  onSelect: (id: string) => void;
  onReset: () => void;
  onFocus: (id: string | null, focusDetails?: boolean) => void;
  onUnavailable: () => void;
  onReady: () => void;
};

// Authored and fallback geometry share station_* groups, stationId extras and
// anchor_* nodes so navigation stays independent of the model source.
export function createEngineScene({
  container,
  markers,
  stations,
  modelUrl,
  breachModelUrl,
  onSelect,
  onReset,
  onFocus,
  onUnavailable,
  onReady,
}: Options): EngineScene {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
  const defaultPolar = ENGINE_DEFAULT_POLAR;
  const cameraRadius = Math.hypot(22, 17);
  camera.position.set(16, 17.7, 16);
  const controls = createFactoryControls(camera, canvas);
  const target = controls.target;
  let angle = Math.PI / 4;
  let viewAngle = angle;
  let viewPolar = defaultPolar;
  let viewSpan = 14.8;
  const ambient = new THREE.HemisphereLight(0xfff9e8, 0x60777b, 2.5);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff6df, 4);
  sun.position.set(-6, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 1,
    far: 40,
  });
  sun.shadow.normalBias = 0.06;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xc9e8ff, 1.2);
  fill.position.set(10, 5, -10);
  scene.add(fill);

  let asset: FactoryAsset | undefined;
  let breached = false;
  let root = new THREE.Group();
  let groups = new Map<string, THREE.Object3D>();
  let anchors = new Map<string, THREE.Object3D>();
  let rotors: THREE.Group[] = [];
  let ready = false;
  scene.add(root);

  const haloGeometry = new THREE.RingGeometry(1.46, 1.52, 48);
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: 0x0751b5,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(haloGeometry, haloMaterial);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.14;
  scene.add(halo);
  let disposed = false,
    paused = false,
    visible = true,
    lost = false;
  let selected: string | null = null;
  halo.visible = false;
  let mixer: THREE.AnimationMixer | undefined;
  let frame = 0,
    lastFrame = 0,
    width = 1,
    height = 1;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projected = new THREE.Vector3();

  type Transition = {
    start: number;
    from: THREE.Vector3;
    to: THREE.Vector3;
    fromSpan: number;
    toSpan: number;
    fromAngle: number;
    toAngle: number;
    fromPolar: number;
    toPolar: number;
    duration: number;
  };
  let transition: Transition | null = null;
  let applyingPose = false;
  let manualView = false;
  const flick = createFactoryFlick(controls, canvas, {
    canSpin: () =>
      ready &&
      !disposed &&
      !lost &&
      visible &&
      !document.hidden &&
      !paused &&
      !preference.matches,
    onSpin: syncAnimation,
  });

  function applyTheme(active: boolean) {
    asset?.applyTheme(active);
    const authored = active && asset?.variant === "breach";
    ambient.color.setHex(active ? (authored ? 0x8fcbea : 0xa9dfff) : 0xfff9e8);
    ambient.groundColor.setHex(
      active ? (authored ? 0x101a30 : 0x18223c) : 0x60777b,
    );
    ambient.intensity = active ? (authored ? 1.5 : 1.8) : 2.5;
    sun.color.setHex(active ? (authored ? 0xcfe9ff : 0xc2eaff) : 0xfff6df);
    sun.intensity = active ? (authored ? 3.2 : 3) : 4;
    fill.color.setHex(active ? (authored ? 0xff70ce : 0xf498d4) : 0xc9e8ff);
    fill.intensity = active ? (authored ? 0.8 : 1.5) : 1.2;
    haloMaterial.color.setHex(active ? 0x69e4ff : 0x0751b5);
    canvas.dataset.theme = active ? "breach" : "normal";
    render();
  }

  let markersDirty = true;
  function render() {
    if (disposed || lost) return;
    renderer.render(scene, camera);
    if (!markersDirty) return;
    markersDirty = false;
    for (const [id, anchor] of anchors) {
      const marker = markers.get(id);
      if (!marker) continue;
      anchor.getWorldPosition(projected).project(camera);
      const x = ((projected.x + 1) / 2) * width;
      const y = ((-projected.y + 1) / 2) * height;
      marker.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
      marker.style.visibility =
        x > 20 && x < width - 20 && y > 78 && y < height - 65
          ? "visible"
          : "hidden";
    }
  }
  function cameraUpdate() {
    markersDirty = true;
    applyingPose = true;
    camera.position
      .setFromSphericalCoords(cameraRadius, viewPolar, viewAngle)
      .add(target);
    camera.lookAt(target);
    const aspect = width / height;
    camera.left = (-viewSpan * aspect) / 2;
    camera.right = (viewSpan * aspect) / 2;
    camera.top = viewSpan / 2;
    camera.bottom = -viewSpan / 2;
    camera.zoom = 1;
    controls.minZoom = viewSpan / 60;
    controls.maxZoom = viewSpan / 2.8;
    camera.updateProjectionMatrix();
    controls.update();
    applyingPose = false;
    render();
  }
  function captureCamera() {
    viewAngle = controls.getAzimuthalAngle();
    viewPolar = controls.getPolarAngle();
    viewSpan = (camera.top - camera.bottom) / camera.zoom;
  }
  function settle() {
    if (!transition) return;
    target.copy(transition.to);
    viewSpan = transition.toSpan;
    viewAngle = transition.toAngle;
    viewPolar = transition.toPolar;
    transition = null;
    cameraUpdate();
    onFocus(selected);
  }
  function fitView(animate = false) {
    flick.stop();
    captureCamera();
    manualView = false;
    const group = selected ? groups.get(selected) : undefined;
    const bounds = group ? new THREE.Box3().setFromObject(group) : undefined;
    const pose = factoryView(
      width,
      height,
      angle,
      bounds
        ? {
            center: bounds.getCenter(new THREE.Vector3()).toArray() as [
              number,
              number,
              number,
            ],
            size: bounds.getSize(new THREE.Vector3()).toArray() as [
              number,
              number,
              number,
            ],
          }
        : undefined,
    );
    transition = {
      start: performance.now(),
      from: target.clone(),
      to: new THREE.Vector3(...pose.target),
      fromSpan: viewSpan,
      toSpan: pose.span,
      fromAngle: viewAngle,
      toAngle: angle,
      fromPolar: viewPolar,
      toPolar: pose.polar,
      duration: width < ENGINE_DESKTOP_WIDTH ? 720 : 520,
    };
    if (!animate || preference.matches || lost) settle();
    syncAnimation();
  }
  function needsFrames() {
    return (
      !disposed &&
      !lost &&
      visible &&
      !document.hidden &&
      (Boolean(transition) ||
        flick.active ||
        (ready && !paused && !preference.matches))
    );
  }
  function tick(time: number) {
    frame = 0;
    if (!needsFrames()) return;
    if (time - lastFrame < 1000 / (transition || flick.active ? 60 : 30)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const elapsed = (time - lastFrame) / 1000;
    const dt = Math.min(elapsed, 0.05);
    lastFrame = time;
    if (!paused && !preference.matches) {
      for (const rotor of rotors) rotor.rotation.z += dt * 0.65;
      mixer?.update(dt);
      asset?.updateEffects?.(dt);
    }
    if (transition) {
      const progress = Math.min(
        1,
        (time - transition.start) / transition.duration,
      );
      const eased =
        width < ENGINE_DESKTOP_WIDTH
          ? progress * progress * (3 - 2 * progress)
          : 1 - Math.pow(1 - progress, 3);
      target.lerpVectors(transition.from, transition.to, eased);
      viewSpan = THREE.MathUtils.lerp(
        transition.fromSpan,
        transition.toSpan,
        eased,
      );
      viewAngle = THREE.MathUtils.lerp(
        transition.fromAngle,
        transition.toAngle,
        eased,
      );
      viewPolar = THREE.MathUtils.lerp(
        transition.fromPolar,
        transition.toPolar,
        eased,
      );
      if (progress === 1) settle();
      else cameraUpdate();
    } else if (flick.active) flick.step(elapsed);
    else render();
    if (needsFrames()) frame = requestAnimationFrame(tick);
  }
  function syncAnimation() {
    cancelAnimationFrame(frame);
    if (preference.matches || paused || !visible || document.hidden)
      flick.cancel();
    if (preference.matches) settle();
    if (needsFrames()) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
    render();
  }
  function pick(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(root, true)[0];
    let object: THREE.Object3D | null = hit?.object ?? null;
    while (object) {
      if (object.userData.stationId) return object.userData.stationId as string;
      object = object.parent;
    }
    return null;
  }
  const gesture = new FactoryPointerGesture();
  const beginNavigation = () => {
    flick.stop();
    manualView = true;
    if (transition) {
      transition = null;
      onFocus(selected, false);
    }
    angle = controls.getAzimuthalAngle();
  };
  const controlsChanged = () => {
    if (applyingPose) return;
    markersDirty = true;
    angle = controls.getAzimuthalAngle();
    render();
  };
  const zoom = (direction: number) => {
    beginNavigation();
    if (direction > 0) controls.dollyIn(0.8);
    else controls.dollyOut(0.8);
  };
  const keyDown = (event: KeyboardEvent) => {
    if (event.target !== container || event.altKey) return;
    if (event.key.startsWith("Arrow")) beginNavigation();
    else if (event.metaKey || event.ctrlKey) return;
    else if (event.key === "+" || event.key === "=" || event.key === "-") {
      event.preventDefault();
      zoom(event.key === "-" ? -1 : 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      onReset();
    }
  };
  const pointerDown = (event: PointerEvent) => {
    gesture.down(event);
    container.focus({ preventScroll: true });
  };
  const pointerUp = (event: PointerEvent) => {
    if (gesture.up(event)) {
      const id = pick(event);
      if (id) onSelect(id);
    }
  };
  const pointerMove = (event: PointerEvent) => {
    gesture.move(event);
    if (!event.buttons && event.pointerType !== "touch")
      canvas.style.cursor = pick(event) ? "pointer" : "grab";
  };
  const pointerCancel = (event: PointerEvent) => {
    gesture.cancel(event.pointerId);
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    flick.cancel();
    controls.enabled = false;
    cancelAnimationFrame(frame);
    onUnavailable();
  };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointercancel", pointerCancel);
  canvas.addEventListener("webglcontextlost", contextLost);
  controls.addEventListener("start", beginNavigation);
  controls.addEventListener("change", controlsChanged);
  container.addEventListener("keydown", keyDown);
  controls.listenToKeyEvents(container);
  document.addEventListener("visibilitychange", syncAnimation);
  preference.addEventListener("change", syncAnimation);
  const resize = new ResizeObserver(() => {
    markersDirty = true;
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    if (manualView) {
      // Resize the projection without throwing away a user's pan/tilt/zoom.
      camera.left = (-viewSpan * width) / height / 2;
      camera.right = (viewSpan * width) / height / 2;
      camera.updateProjectionMatrix();
      controls.update();
      render();
    } else fitView();
  });
  resize.observe(container);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  });
  intersection.observe(container);
  fitView();

  function installFactory(next: FactoryAsset) {
    const first = !ready;
    scene.remove(root);
    asset?.releaseGpu();
    asset = next;
    root = next.root;
    groups = next.groups;
    anchors = next.anchors;
    mixer = next.mixer;
    rotors = next.rotors;
    scene.add(root);
    canvas.dataset.model = next.variant;
    markersDirty = true;
    applyTheme(breached);
    const center = selected
      ? groups.get(selected)?.getWorldPosition(new THREE.Vector3())
      : undefined;
    halo.visible = Boolean(center);
    if (center) {
      halo.position.x = center.x;
      halo.position.z = center.z;
    }
    ready = true;
    // Theme-only swaps must preserve gestures, camera, transition and selection.
    if (first && !manualView) fitView();
    if (!lost) onReady();
    syncAnimation();
  }

  const assets = createFactoryAssetStore({
    async load(variant, signal) {
      const url = variant === "breach" ? breachModelUrl : modelUrl;
      if (url) {
        try {
          return await loadFactoryAsset(url, variant, stations, signal);
        } catch (error) {
          if (variant === "breach" || signal.aborted) throw error;
        }
      } else if (variant === "breach") {
        throw new Error("No breach asset configured");
      }
      const { createFallbackFactory } = await import("@/lib/engine-fallback");
      signal.throwIfAborted();
      const fallback = createFallbackFactory(stations);
      return prepareFactoryAsset(
        fallback.root,
        "fallback",
        stations,
        [],
        fallback,
      );
    },
    activate: installFactory,
    unavailable: onUnavailable,
  });
  assets.select("normal");

  function setBreach(active: boolean) {
    breached = active;
    assets.select(active ? "breach" : "normal");
    applyTheme(active);
  }

  return {
    select(id) {
      selected = id;
      const center = groups.get(id)?.getWorldPosition(new THREE.Vector3());
      halo.visible = Boolean(center);
      if (center) {
        halo.position.x = center.x;
        halo.position.z = center.z;
      }
      fitView(true);
    },
    navigate(mode) {
      flick.stop();
      setFactoryNavigation(controls, mode);
    },
    zoom,
    reset() {
      selected = null;
      halo.visible = false;
      angle = Math.PI / 4;
      fitView(true);
    },
    pause(value) {
      paused = value;
      syncAnimation();
    },
    breach: setBreach,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      controls.removeEventListener("start", beginNavigation);
      controls.removeEventListener("change", controlsChanged);
      flick.dispose();
      controls.dispose();
      container.removeEventListener("keydown", keyDown);
      document.removeEventListener("visibilitychange", syncAnimation);
      preference.removeEventListener("change", syncAnimation);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointercancel", pointerCancel);
      canvas.removeEventListener("webglcontextlost", contextLost);
      assets.dispose();
      haloGeometry.dispose();
      haloMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
