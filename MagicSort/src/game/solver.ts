/**
 * Solvability check on bare color stacks (hidden flags don't affect whether a
 * level can be solved, only what the player can see). DFS over canonical
 * states — tubes are interchangeable, so each state is keyed with its tubes
 * sorted, which collapses a huge number of symmetric positions.
 */
export function isSolvable(start: number[][], capacity: number, maxStates = 150000): boolean {
  const keyOf = (state: number[][]) => state.map((t) => t.join(',')).sort().join('|');
  const tubeDone = (t: number[]) => t.length === capacity && t.every((c) => c === t[0]);
  const allDone = (state: number[][]) => state.every((t) => t.length === 0 || tubeDone(t));

  const visited = new Set<string>();
  const stack: number[][][] = [start.map((t) => [...t])];
  visited.add(keyOf(start));

  while (stack.length > 0) {
    if (visited.size > maxStates) return false;
    const state = stack.pop()!;
    if (allDone(state)) return true;

    for (let from = 0; from < state.length; from++) {
      const src = state[from];
      if (src.length === 0 || tubeDone(src)) continue;
      const top = src[src.length - 1];
      let run = 1;
      while (src.length - 1 - run >= 0 && src[src.length - 1 - run] === top) run++;
      const mono = run === src.length;
      let usedEmpty = false;

      for (let to = 0; to < state.length; to++) {
        if (to === from) continue;
        const dst = state[to];
        if (dst.length >= capacity) continue;
        if (dst.length === 0) {
          if (mono) continue; // pouring a mono tube into an empty one achieves nothing
          if (usedEmpty) continue; // all empty tubes are equivalent
          usedEmpty = true;
        } else if (dst[dst.length - 1] !== top) {
          continue;
        }

        const amount = Math.min(run, capacity - dst.length);
        const next = state.map((t) => [...t]);
        next[to].push(...next[from].splice(next[from].length - amount, amount));
        const k = keyOf(next);
        if (!visited.has(k)) {
          visited.add(k);
          stack.push(next);
        }
      }
    }
  }
  return false;
}
