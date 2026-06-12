import { mulberry32, shuffle } from './rng';
import { isSolvable } from './solver';
import { LevelConfig, Tube } from './types';

export const MAX_COLORS = 12;

/**
 * Difficulty curve:
 *  - colors ramp from 3 (levels 1-2) up to 12 (level 19+), one more every 2 levels
 *  - hidden "?" segments appear at level 5 and cover more of the board over time
 *  - bottles grow taller at level 25 (capacity 5) and level 45 (capacity 6)
 *  - undo budget shrinks as levels climb
 * Empty bottles stay at 2 — the classic water-sort proportion.
 */
export function levelConfig(level: number): LevelConfig {
  const capacity = 4 + (level >= 25 ? 1 : 0) + (level >= 45 ? 1 : 0);
  const colors = Math.min(MAX_COLORS, 3 + Math.floor((level - 1) / 2));
  const hiddenFraction = level < 5 ? 0 : Math.min(0.85, 0.06 * (level - 4));
  const undos = Math.max(2, 10 - Math.floor(level / 3));
  return {
    level,
    capacity,
    colors,
    emptyTubes: 2,
    hiddenFraction,
    undos,
    extraBottles: 1,
    reveals: hiddenFraction > 0 ? 1 : 0,
    skips: 1,
  };
}

export function generateLevel(level: number): { tubes: Tube[]; config: LevelConfig } {
  const config = levelConfig(level);
  const { capacity, colors, emptyTubes } = config;

  for (let attempt = 0; attempt < 12; attempt++) {
    const rnd = mulberry32(level * 7919 + attempt * 104729 + 1);
    const units: number[] = [];
    for (let c = 0; c < colors; c++) {
      for (let i = 0; i < capacity; i++) units.push(c);
    }
    shuffle(units, rnd);

    const stacks: number[][] = [];
    for (let t = 0; t < colors; t++) {
      stacks.push(units.slice(t * capacity, (t + 1) * capacity));
    }
    for (let e = 0; e < emptyTubes; e++) stacks.push([]);

    // No freebies: reject deals that hand the player an already-finished bottle.
    if (stacks.some((t) => t.length === capacity && t.every((c) => c === t[0]))) continue;
    if (!isSolvable(stacks, capacity)) continue;
    return { tubes: applyHidden(stacks, config, rnd), config };
  }

  // Random deals are almost always solvable, but if every attempt failed,
  // scramble backwards from the solved state — solvable by construction.
  const rnd = mulberry32(level * 31337 + 7);
  return { tubes: applyHidden(reverseScramble(config, rnd), config, rnd), config };
}

function applyHidden(stacks: number[][], config: LevelConfig, rnd: () => number): Tube[] {
  return stacks.map((stack) =>
    stack.map((color, idx) => ({
      color,
      hidden: idx < stack.length - 1 && rnd() < config.hiddenFraction,
    })),
  );
}

/**
 * Builds a level by undoing legal pours starting from the solved position.
 * Each reverse step lifts k same-colored units off tube B onto tube A such
 * that the forward pour A->B is legal in the resulting state: either B was
 * emptied (k === B.length) or some of that color was left on B's top
 * (k < run), and A's top differs so the forward pour moves exactly k units.
 */
function reverseScramble(config: LevelConfig, rnd: () => number): number[][] {
  const { capacity, colors, emptyTubes } = config;
  const tubes: number[][] = [];
  for (let c = 0; c < colors; c++) tubes.push(Array(capacity).fill(c));
  for (let e = 0; e < emptyTubes; e++) tubes.push([]);

  const steps = 40 + config.level * 4;
  for (let m = 0; m < steps; m++) {
    const candidates: Array<[number, number, number]> = [];
    for (let b = 0; b < tubes.length; b++) {
      const B = tubes[b];
      if (B.length === 0) continue;
      const top = B[B.length - 1];
      let run = 1;
      while (B.length - 1 - run >= 0 && B[B.length - 1 - run] === top) run++;
      for (let a = 0; a < tubes.length; a++) {
        if (a === b) continue;
        const A = tubes[a];
        const space = capacity - A.length;
        if (space === 0) continue;
        if (A.length > 0 && A[A.length - 1] === top) continue;
        const maxK = Math.min(run, space);
        for (let k = 1; k <= maxK; k++) {
          if (k === B.length || k < run) candidates.push([b, a, k]);
        }
      }
    }
    if (candidates.length === 0) break;
    const [b, a, k] = candidates[Math.floor(rnd() * candidates.length)];
    tubes[a].push(...tubes[b].splice(tubes[b].length - k, k));
  }
  return tubes;
}
