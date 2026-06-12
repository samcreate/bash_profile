import AsyncStorage from '@react-native-async-storage/async-storage';

const LEVEL_KEY = '@magic_sort/level';

export async function loadLevel(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(LEVEL_KEY);
    const n = raw ? parseInt(raw, 10) : 1;
    return Number.isFinite(n) && n >= 1 ? n : 1;
  } catch {
    return 1;
  }
}

export async function saveLevel(level: number): Promise<void> {
  try {
    await AsyncStorage.setItem(LEVEL_KEY, String(level));
  } catch {
    // Progress persistence is best-effort; gameplay continues regardless.
  }
}
