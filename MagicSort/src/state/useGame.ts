import { useCallback, useEffect, useMemo, useState } from 'react';
import { hasAnyMove, isSolved, pour } from '../game/engine';
import { generateLevel, levelConfig } from '../game/levels';
import { LevelConfig, Tube } from '../game/types';
import { loadLevel, saveLevel } from './storage';

export interface Game {
  loaded: boolean;
  level: number;
  config: LevelConfig;
  tubes: Tube[];
  selected: number | null;
  moves: number;
  undosLeft: number;
  bottlesLeft: number;
  revealsLeft: number;
  skipsLeft: number;
  won: boolean;
  stuck: boolean;
  canUndo: boolean;
  tapTube: (index: number) => void;
  undo: () => void;
  addBottle: () => void;
  revealAll: () => void;
  skipLevel: () => void;
  restart: () => void;
  nextLevel: () => void;
}

export function useGame(): Game {
  const [loaded, setLoaded] = useState(false);
  const [level, setLevel] = useState(1);
  const [config, setConfig] = useState<LevelConfig>(() => levelConfig(1));
  const [tubes, setTubes] = useState<Tube[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<Tube[][]>([]);
  const [undosLeft, setUndosLeft] = useState(0);
  const [bottlesLeft, setBottlesLeft] = useState(0);
  const [revealsLeft, setRevealsLeft] = useState(0);
  const [skipsLeft, setSkipsLeft] = useState(0);

  const startLevel = useCallback((n: number) => {
    const { tubes: fresh, config: cfg } = generateLevel(n);
    setLevel(n);
    setConfig(cfg);
    setTubes(fresh);
    setSelected(null);
    setMoves(0);
    setHistory([]);
    setUndosLeft(cfg.undos);
    setBottlesLeft(cfg.extraBottles);
    setRevealsLeft(cfg.reveals);
    setSkipsLeft(cfg.skips);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLevel().then((n) => {
      if (cancelled) return;
      startLevel(n);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [startLevel]);

  const won = useMemo(
    () => loaded && tubes.length > 0 && isSolved(tubes, config.capacity),
    [loaded, tubes, config.capacity],
  );
  const stuck = useMemo(
    () => loaded && tubes.length > 0 && !won && !hasAnyMove(tubes, config.capacity),
    [loaded, tubes, won, config.capacity],
  );

  const tapTube = useCallback(
    (index: number) => {
      if (won) return;
      if (selected === null) {
        if (tubes[index].length > 0) setSelected(index);
        return;
      }
      if (selected === index) {
        setSelected(null);
        return;
      }
      const next = pour(tubes, selected, index, config.capacity);
      if (next) {
        setHistory((h) => [...h, tubes]);
        setTubes(next);
        setMoves((m) => m + 1);
        setSelected(null);
      } else {
        setSelected(tubes[index].length > 0 ? index : null);
      }
    },
    [won, selected, tubes, config.capacity],
  );

  const undo = useCallback(() => {
    if (undosLeft <= 0 || history.length === 0) return;
    setTubes(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
    setUndosLeft((u) => u - 1);
    setSelected(null);
  }, [undosLeft, history]);

  const addBottle = useCallback(() => {
    if (bottlesLeft <= 0 || won) return;
    setTubes((t) => [...t, []]);
    setBottlesLeft((b) => b - 1);
  }, [bottlesLeft, won]);

  const revealAll = useCallback(() => {
    if (revealsLeft <= 0 || won) return;
    setTubes((t) => t.map((tube) => tube.map((s) => ({ ...s, hidden: false }))));
    setRevealsLeft((r) => r - 1);
  }, [revealsLeft, won]);

  const nextLevel = useCallback(() => {
    const n = level + 1;
    saveLevel(n);
    startLevel(n);
  }, [level, startLevel]);

  const skipLevel = useCallback(() => {
    if (skipsLeft <= 0) return;
    nextLevel();
  }, [skipsLeft, nextLevel]);

  const restart = useCallback(() => startLevel(level), [startLevel, level]);

  return {
    loaded,
    level,
    config,
    tubes,
    selected,
    moves,
    undosLeft,
    bottlesLeft,
    revealsLeft,
    skipsLeft,
    won,
    stuck,
    canUndo: undosLeft > 0 && history.length > 0,
    tapTube,
    undo,
    addBottle,
    revealAll,
    skipLevel,
    restart,
    nextLevel,
  };
}
