export const ENGINE_DESKTOP_WIDTH = 900;
export const ENGINE_POPUP_WIDTH = 360;
export const ENGINE_DEFAULT_POLAR = Math.atan2(22, 17);

type Bounds = {
  center: [number, number, number];
  size: [number, number, number];
};

// Keep the selected machine inside the unobscured canvas area. Bounds are in
// world space, so authored and procedural factories share the same framing.
export function factoryView(
  width: number,
  height: number,
  angle: number,
  bounds?: Bounds,
) {
  const aspect = width / height;
  if (!bounds) {
    return {
      target: [0, 0.7, 0] as [number, number, number],
      span: Math.max(14.8, 22 / aspect),
      polar: ENGINE_DEFAULT_POLAR,
    };
  }
  const [x, y, z] = bounds.size;
  const mobile = width < ENGINE_DESKTOP_WIDTH;
  const polar = mobile ? Math.PI / 3 : ENGINE_DEFAULT_POLAR;
  const elevation = Math.PI / 2 - polar;
  const projectedWidth =
    Math.abs(Math.cos(angle)) * x + Math.abs(Math.sin(angle)) * z;
  const projectedHeight =
    (Math.abs(Math.sin(angle)) * x + Math.abs(Math.cos(angle)) * z) *
      Math.sin(elevation) +
    y * Math.cos(elevation);
  const availableWidth = Math.max(
    1,
    width - (mobile ? 40 : ENGINE_POPUP_WIDTH + 72),
  );
  const availableHeight = Math.max(1, height - 160);
  const span = Math.max(
    mobile ? 4.8 : 6.2,
    (projectedWidth * 1.25 * height) / availableWidth,
    (projectedHeight * 1.25 * height) / availableHeight,
  );
  const offset = mobile ? 0 : (((ENGINE_POPUP_WIDTH + 24) / 2) * span) / height;
  return {
    target: [
      bounds.center[0] + Math.cos(angle) * offset,
      bounds.center[1],
      bounds.center[2] - Math.sin(angle) * offset,
    ] as [number, number, number],
    span,
    polar,
  };
}
