import { Segment, Tube } from './types';

export function cloneTubes(tubes: Tube[]): Tube[] {
  return tubes.map((t) => t.map((s) => ({ ...s })));
}

/**
 * The pourable run on top of a tube: contiguous segments of the same color,
 * counting downward from the top. A hidden segment ends the run — the player
 * doesn't know what's under a "?", so it never pours along.
 */
export function topRun(tube: Tube): { color: number; count: number } | null {
  if (tube.length === 0) return null;
  const top = tube[tube.length - 1];
  let count = 1;
  for (let i = tube.length - 2; i >= 0; i--) {
    const s = tube[i];
    if (s.hidden || s.color !== top.color) break;
    count++;
  }
  return { color: top.color, count };
}

export function canPour(tubes: Tube[], from: number, to: number, capacity: number): boolean {
  if (from === to) return false;
  const run = topRun(tubes[from]);
  if (!run) return false;
  const dst = tubes[to];
  if (dst.length >= capacity) return false;
  if (dst.length === 0) return true;
  return dst[dst.length - 1].color === run.color;
}

/** Returns the new tubes after pouring, or null if the move is illegal. */
export function pour(tubes: Tube[], from: number, to: number, capacity: number): Tube[] | null {
  if (!canPour(tubes, from, to, capacity)) return null;
  const next = cloneTubes(tubes);
  const run = topRun(next[from])!;
  const amount = Math.min(run.count, capacity - next[to].length);
  const moved = next[from].splice(next[from].length - amount, amount);
  next[to].push(...moved);
  revealTop(next[from]);
  if (isTubeComplete(next[to], capacity)) {
    next[to].forEach((s) => (s.hidden = false));
  }
  return next;
}

/** Whatever floats to the top is no longer a mystery. */
export function revealTop(tube: Tube): void {
  if (tube.length > 0) tube[tube.length - 1].hidden = false;
}

export function isTubeComplete(tube: Tube, capacity: number): boolean {
  return tube.length === capacity && tube.every((s) => s.color === tube[0].color);
}

export function isSolved(tubes: Tube[], capacity: number): boolean {
  return tubes.every((t) => t.length === 0 || isTubeComplete(t, capacity));
}

export function hasAnyMove(tubes: Tube[], capacity: number): boolean {
  for (let from = 0; from < tubes.length; from++) {
    if (isTubeComplete(tubes[from], capacity)) continue;
    for (let to = 0; to < tubes.length; to++) {
      if (from === to) continue;
      if (!canPour(tubes, from, to, capacity)) continue;
      // Shuffling a single-color tube into an empty tube isn't a real move.
      const run = topRun(tubes[from])!;
      const mono = tubes[from].every((s) => s.color === run.color);
      if (tubes[to].length === 0 && mono) continue;
      return true;
    }
  }
  return false;
}

export function makeSegment(color: number, hidden = false): Segment {
  return { color, hidden };
}
