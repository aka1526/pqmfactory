/**
 * World-space positions of the figures that are actually walking, published every frame by
 * the living props and read by the doors, so openings swing or slide aside for traffic.
 */
type Mover = { x: number; z: number; r: number };

const movers = new Map<number, Mover>();
let nextId = 1;

/** Reserve a slot for one figure; call `releaseMover` with the returned id when it unmounts. */
export function claimMover(): number {
  return nextId++;
}

export function releaseMover(id: number): void {
  movers.delete(id);
}

/** Publish the current world position of a moving figure; `r` is its clearance radius. */
export function moveMover(id: number, x: number, z: number, r: number): void {
  movers.set(id, { x, z, r });
}

/** Distance from a point to the closest moving figure, minus its radius; Infinity when none. */
export function trafficDistance(x: number, z: number): number {
  let best = Infinity;
  for (const m of movers.values()) {
    const d = Math.hypot(m.x - x, m.z - z) - m.r;
    if (d < best) best = d;
  }
  return best;
}
