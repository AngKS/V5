import { MOUSE, TOUCH, type OrthographicCamera } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createFactoryControls(
  camera: OrthographicCamera,
  canvas: HTMLElement,
) {
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.7, 0);
  controls.cursor.set(0, 0.7, 0);
  controls.minPolarAngle = Math.PI / 18;
  controls.maxPolarAngle = Math.PI / 2 - 0.08;
  controls.maxTargetRadius = 24;
  controls.rotateSpeed = 0.65;
  controls.panSpeed = 0.8;
  controls.zoomSpeed = 0.7;
  controls.keyPanSpeed = 28;
  controls.keyRotateSpeed = 5;
  // Direct updates work while machinery is paused and with reduced motion.
  controls.enableDamping = false;
  controls.cursorStyle = "grab";
  controls.touches.TWO = TOUCH.DOLLY_PAN;
  controls.update();
  return controls;
}

export function setFactoryNavigation(
  controls: OrbitControls,
  mode: "orbit" | "pan",
) {
  controls.mouseButtons.LEFT = mode === "pan" ? MOUSE.PAN : MOUSE.ROTATE;
  controls.touches.ONE = mode === "pan" ? TOUCH.PAN : TOUCH.ROTATE;
}
