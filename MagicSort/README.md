# 🧙‍♂️ Magic Sort

A potion-sorting puzzle game built with React Native (Expo). Sort the colored
potions so every bottle holds a single color — and watch out for the mystery
"?" layers.

## How to play

- **Tap a bottle** to pick it up, then **tap another bottle** to pour.
- A pour is legal only when the destination is **empty** or its **top color
  matches** the color being poured, and there's room for it.
- Pouring moves the whole run of matching color on top (as much as fits).
- **Hidden "?" layers** keep their color secret until they reach the top.
- You win when every bottle is empty or full of one color.

## Power-ups

| Power-up | Effect |
| --- | --- |
| ↩️ Undo | Take back the last pour (limited per level) |
| 🧪 Bottle | Add one extra empty bottle |
| 🔮 Reveal | Uncover every hidden "?" layer |
| ⏭️ Skip | Jump past a level that has you beat |

## Progressive difficulty

Every level is procedurally generated from the level number (deterministic —
level 17 is the same for everyone) and is **guaranteed solvable**: each deal
is checked by a built-in solver before it's served, with a
scramble-from-solved fallback.

The screws tighten as you climb:

- **Colors:** 3 at level 1, +1 every 2 levels, up to 12 (level 19+)
- **Hidden layers:** appear at level 5, covering up to 85% of the board
- **Bottle height:** capacity 5 at level 25, capacity 6 at level 45
- **Undo budget:** shrinks from 10 down to 2

Progress is saved on device, so you pick up where you left off.

## Running it

```bash
npm install
npm start          # then scan the QR code with Expo Go
npm run android    # or launch directly on Android
npm run ios        # or iOS
```

## Development

```bash
npm run typecheck  # TypeScript
npm run verify     # engine + solver + level-generation checks (levels 1-50)
```

Code layout:

- `src/game/` — pure game logic: pour engine, solvability solver, level
  generator and difficulty curve, seeded RNG
- `src/state/` — `useGame` hook (selection, undo history, power-ups, win/stuck
  detection) and AsyncStorage persistence
- `src/ui/` — bottles, power-up bar, game screen, theme
