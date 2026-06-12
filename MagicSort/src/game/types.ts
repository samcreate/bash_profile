export interface Segment {
  color: number;
  hidden: boolean;
}

/** Index 0 is the bottom of the bottle; the last element is the top. */
export type Tube = Segment[];

export interface LevelConfig {
  level: number;
  capacity: number;
  colors: number;
  emptyTubes: number;
  /** Probability that a non-top segment starts the level hidden ("?"). */
  hiddenFraction: number;
  undos: number;
  extraBottles: number;
  reveals: number;
  skips: number;
}
