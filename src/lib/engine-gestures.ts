type Pointer = {
  pointerId: number;
  clientX: number;
  clientY: number;
  button: number;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
};

/** Only a single, unmodified primary tap may select a machine. A drag that
 * returns to its origin, a pinch, or a cancelled pointer is still a gesture. */
export class FactoryPointerGesture {
  private pointers = new Set<number>();
  private tap: { id: number; x: number; y: number } | null = null;

  down(event: Pointer) {
    this.pointers.add(event.pointerId);
    this.tap =
      this.pointers.size === 1 &&
      event.button === 0 &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
  }

  move(event: Pointer) {
    if (
      this.tap?.id === event.pointerId &&
      Math.hypot(event.clientX - this.tap.x, event.clientY - this.tap.y) >= 8
    )
      this.tap = null;
  }

  up(event: Pointer) {
    this.move(event);
    const isTap = this.pointers.size === 1 && this.tap?.id === event.pointerId;
    this.pointers.delete(event.pointerId);
    this.tap = null;
    return isTap;
  }

  cancel(pointerId: number) {
    this.pointers.delete(pointerId);
    this.tap = null;
  }
}
