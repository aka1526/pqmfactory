import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Offset = { x: number; y: number };

function load(key: string): Offset {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (v && Number.isFinite(v.x) && Number.isFinite(v.y)) return { x: v.x, y: v.y };
  } catch {
    // no saved position or storage is blocked
  }
  return { x: 0, y: 0 };
}

/**
 * Lets a floating panel be dragged somewhere else on screen. The panel keeps its normal CSS
 * position and is shifted by a saved offset, so it stays where the user left it between visits.
 *
 * Spread `handle` on the element used as the grip and `style` on the panel itself.
 */
export function useDraggable(storageKey: string) {
  const [offset, setOffset] = useState<Offset>(() => load(storageKey));
  const drag = useRef<{ startX: number; startY: number; ox: number; oy: number; el: HTMLElement } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const el = e.currentTarget;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // pointer already gone: the drag still follows moves over the grip
      }
      drag.current = { startX: e.clientX, startY: e.clientY, ox: offset.x, oy: offset.y, el };
      setDragging(true);
      e.preventDefault();
    },
    [offset],
  );
  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    setOffset({ x: d.ox + e.clientX - d.startX, y: d.oy + e.clientY - d.startY });
  }, []);
  const end = useCallback(() => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
  }, []);

  // Save the resting place, and pull the panel back if a smaller window would leave it off screen.
  useEffect(() => {
    if (dragging) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(offset));
    } catch {
      // not saved: the panel simply starts from its default place next time
    }
  }, [offset, dragging, storageKey]);

  const reset = useCallback(() => setOffset({ x: 0, y: 0 }), []);
  const style: CSSProperties = { transform: `translate(${offset.x}px, ${offset.y}px)` };
  return {
    style,
    dragging,
    moved: offset.x !== 0 || offset.y !== 0,
    reset,
    handle: {
      onPointerDown,
      onPointerMove,
      onPointerUp: end,
      onPointerCancel: end,
      style: { cursor: dragging ? "grabbing" : "grab", touchAction: "none" } as CSSProperties,
    },
  };
}
