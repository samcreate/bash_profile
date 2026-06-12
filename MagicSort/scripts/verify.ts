/**
 * Sanity harness: `npm run verify`
 * Confirms every generated level is solvable, the difficulty curve ramps,
 * and core pour/undo/win mechanics behave.
 */
import { canPour, hasAnyMove, isSolved, pour, topRun } from '../src/game/engine';
import { generateLevel, levelConfig } from '../src/game/levels';
import { isSolvable } from '../src/game/solver';
import { Tube } from '../src/game/types';

let failures = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    failures++;
    console.error(`FAIL ${name}`);
  } else {
    console.log(`ok   ${name}`);
  }
}

// --- engine mechanics ---
const T = (...colors: number[]): Tube => colors.map((c) => ({ color: c, hidden: false }));
const cap = 4;

{
  const tubes = [T(0, 0, 1), T(1), T(), T(0)];
  check('pour onto matching top', canPour(tubes, 0, 1, cap));
  check('pour onto empty', canPour(tubes, 0, 2, cap));
  check('cannot pour onto mismatched top', !canPour(tubes, 3, 1, cap));
  const after = pour(tubes, 0, 1, cap)!;
  check('pour moves the run', after[1].length === 2 && after[0].length === 2);
  check('original state untouched', tubes[0].length === 3);
}

{
  const full = [T(0, 0, 0, 0), T(1, 1, 1, 1), T()];
  check('solved detection', isSolved(full, cap));
  const mixed = [T(0, 1, 0, 1), T(1, 0, 1, 0), T()];
  check('unsolved detection', !isSolved(mixed, cap));
}

{
  // Hidden segment stops the pourable run.
  const tube: Tube = [
    { color: 0, hidden: false },
    { color: 0, hidden: true },
    { color: 0, hidden: false },
  ];
  check('hidden segment blocks run', topRun(tube)!.count === 1);
  const tubes = [tube, T()];
  const after = pour(tubes, 0, 1, cap)!;
  check('reveal after pour', after[0][after[0].length - 1].hidden === false);
}

{
  const stuckState = [T(0, 1, 0, 1), T(1, 0, 1, 0)];
  check('stuck detection', !hasAnyMove(stuckState, cap));
}

// --- solver ---
check('solver: trivial solvable', isSolvable([[0, 0, 0, 0], []], cap));
check('solver: impossible (no space)', !isSolvable([[0, 1, 0, 1], [1, 0, 1, 0]], cap));

// --- level generation & difficulty curve ---
let prevColors = 0;
for (let level = 1; level <= 50; level++) {
  const { tubes, config } = generateLevel(level);
  const stacks = tubes.map((t) => t.map((s) => s.color));
  const unitCount = stacks.flat().length;
  const perColor = new Map<number, number>();
  for (const c of stacks.flat()) perColor.set(c, (perColor.get(c) ?? 0) + 1);

  const ok =
    tubes.length === config.colors + config.emptyTubes &&
    unitCount === config.colors * config.capacity &&
    [...perColor.values()].every((n) => n === config.capacity) &&
    !isSolved(tubes, config.capacity) &&
    isSolvable(stacks, config.capacity) &&
    tubes.every((t) => t.length === 0 || !t[t.length - 1].hidden) &&
    config.colors >= prevColors;
  check(`level ${level}: ${config.colors} colors, cap=${config.capacity}, hidden=${config.hiddenFraction.toFixed(2)}, undos=${config.undos}`, ok);
  prevColors = config.colors;
}

// Deterministic generation: same level twice -> identical board.
{
  const a = JSON.stringify(generateLevel(17).tubes);
  const b = JSON.stringify(generateLevel(17).tubes);
  check('deterministic generation', a === b);
}

// Difficulty config keeps ramping after colors max out.
{
  const c20 = levelConfig(20);
  const c30 = levelConfig(30);
  const c60 = levelConfig(60);
  check('capacity keeps ramping', c30.capacity > c20.capacity && c60.capacity > c30.capacity);
  check('undo budget shrinks', c60.undos < c20.undos);
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('\nAll checks passed');
