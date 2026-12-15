import { MOUSE, TOUCH } from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";

type Options = { canSpin: () => boolean; onSpin: () => void };
type Sample = { x: number; y: number; time: number };
const DRAG = 1.8;
const STOP_SPEED = 0.04;

/** Release velocity, not drag distance, drives a bounded horizontal coast.
 * Uses the scene's existing frame loop; idle controls create no extra frames. */
export function createFactoryFlick(
  controls: OrbitControls,
  canvas: HTMLElement,
  { canSpin, onSpin }: Options,
) {
  const document = canvas.ownerDocument;
  const pointers = new Set<number>();
  let candidate: number | null = null;
  let samples: Sample[] = [];
  let velocity = 0;
  let disposed = false;

  const unmodified = (event: PointerEvent) =>
    !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey;
  const orbiting = (event: PointerEvent) =>
    controls.enabled &&
    controls.enableRotate &&
    unmodified(event) &&
    (event.pointerType === "touch"
      ? controls.touches.ONE === TOUCH.ROTATE
      : controls.mouseButtons.LEFT === MOUSE.ROTATE);

  function stop() {
    velocity = 0;
    candidate = null;
    samples = [];
  }
  function detach() {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerup", up);
    document.removeEventListener("pointercancel", cancelPointer);
  }
  function cancel() {
    stop();
    pointers.clear();
    detach();
  }
  function sample(event: PointerEvent) {
    samples = samples.filter((item) => event.timeStamp - item.time <= 100);
    samples.push({ x: event.clientX, y: event.clientY, time: event.timeStamp });
    // Bound memory even on high-frequency pen/touch devices.
    if (samples.length > 16) samples.shift();
  }
  function down(event: PointerEvent) {
    stop();
    if (pointers.size === 0) {
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerup", up, { passive: true });
      document.addEventListener("pointercancel", cancelPointer, {
        passive: true,
      });
    }
    pointers.add(event.pointerId);
    if (
      pointers.size === 1 &&
      event.button === 0 &&
      orbiting(event) &&
      canSpin()
    ) {
      candidate = event.pointerId;
      sample(event);
    }
  }
  function move(event: PointerEvent) {
    if (candidate !== event.pointerId) return;
    if (!orbiting(event) || !canSpin()) return stop();
    sample(event);
  }
  function up(event: PointerEvent) {
    const eligible = candidate === event.pointerId && pointers.size === 1;
    pointers.delete(event.pointerId);
    if (pointers.size === 0) detach();
    if (!eligible) return;
    move(event);
    candidate = null;
    const first = samples[0];
    const last = samples.at(-1);
    samples = [];
    if (!first || !last || !canSpin()) return;
    const dx = last.x - first.x;
    const duration = last.time - first.time;
    if (
      duration < 12 ||
      Math.abs(dx) < 12 ||
      Math.abs(dx) < Math.abs(last.y - first.y)
    )
      return;
    // Match OrbitControls' pixels-to-angle conversion (height, including on desktop).
    const speed =
      ((dx / duration) * 1000 * Math.PI * 2 * controls.rotateSpeed) /
      Math.max(1, canvas.clientHeight);
    if (Math.abs(speed) < 0.8) return;
    velocity = Math.max(-8, Math.min(8, speed));
    onSpin();
  }
  function cancelPointer(event: PointerEvent) {
    pointers.delete(event.pointerId);
    stop();
    if (pointers.size === 0) detach();
  }

  canvas.addEventListener("pointerdown", down, { passive: true });
  canvas.addEventListener("pointercancel", cancelPointer, { passive: true });
  document.defaultView?.addEventListener("blur", cancel);

  return {
    get active() {
      return velocity !== 0;
    },
    step(seconds: number) {
      if (disposed || !canSpin()) return stop();
      if (!velocity || !Number.isFinite(seconds) || seconds <= 0) return;
      // Exact exponential integration is consistent across refresh rates. A stalled
      // frame loses its elapsed momentum without jumping through a large angle.
      const rotation =
        (velocity * (1 - Math.exp(-DRAG * Math.min(seconds, 0.1)))) / DRAG;
      velocity *= Math.exp(-DRAG * seconds);
      if (Math.abs(velocity) < STOP_SPEED) velocity = 0;
      controls.rotateLeft(rotation);
    },
    stop,
    cancel,
    dispose() {
      disposed = true;
      cancel();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointercancel", cancelPointer);
      document.defaultView?.removeEventListener("blur", cancel);
    },
  };
}
