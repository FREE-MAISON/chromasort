export type GameColor =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "pink";

export const GAME_COLORS: GameColor[] = [
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
];

export const COLOR_VALUES: Record<GameColor, string> = {
  red: "#f64a4a",
  orange: "#ff8c42",
  yellow: "#ffd93d",
  green: "#6bcb77",
  teal: "#4ecdc4",
  blue: "#4d96ff",
  purple: "#c77dff",
  pink: "#ff6eb4",
};

export const COLOR_GLOW: Record<GameColor, string> = {
  red: "rgba(246, 74, 74, 0.6)",
  orange: "rgba(255, 140, 66, 0.6)",
  yellow: "rgba(255, 217, 61, 0.6)",
  green: "rgba(107, 203, 119, 0.6)",
  teal: "rgba(78, 205, 196, 0.6)",
  blue: "rgba(77, 150, 255, 0.6)",
  purple: "rgba(199, 125, 255, 0.6)",
  pink: "rgba(255, 110, 180, 0.6)",
};

export interface TubeState {
  segments: GameColor[];
  capacity: number;
}

export interface LevelConfig {
  id: number;
  difficulty: "easy" | "medium" | "hard" | "expert";
  numColors: number;
  numTubes: number;
  tubes: TubeState[];
  tubeCapacity: number;
}

export const DIFFICULTY_CONFIG = {
  easy: { numColors: 4, numTubes: 6, emptyTubes: 2 },
  medium: { numColors: 5, numTubes: 7, emptyTubes: 2 },
  hard: { numColors: 6, numTubes: 8, emptyTubes: 2 },
  expert: { numColors: 7, numTubes: 9, emptyTubes: 2 },
} as const;

export const DIFFICULTY_LABELS = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  expert: "Expert",
} as const;

// Seeded PRNG (mulberry32)
function mulberry32(initialSeed: number) {
  let s = initialSeed;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  const rng = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getLevelDifficulty(
  levelId: number,
): "easy" | "medium" | "hard" | "expert" {
  if (levelId < 5) return "easy";
  if (levelId < 10) return "medium";
  if (levelId < 15) return "hard";
  return "expert";
}

export function getDifficultyLevels(
  difficulty: "easy" | "medium" | "hard" | "expert",
): number[] {
  const starts = { easy: 0, medium: 5, hard: 10, expert: 15 };
  const start = starts[difficulty];
  return Array.from({ length: 5 }, (_, i) => start + i);
}

export function generateLevel(levelId: number): LevelConfig {
  const difficulty = getLevelDifficulty(levelId);
  const config = DIFFICULTY_CONFIG[difficulty];
  const tubeCapacity = 4;
  const { numColors, numTubes, emptyTubes } = config;

  // Build a pool of segments: numColors × tubeCapacity segments
  const pool: GameColor[] = [];
  const colors = GAME_COLORS.slice(0, numColors);
  for (const color of colors) {
    for (let i = 0; i < tubeCapacity; i++) {
      pool.push(color);
    }
  }

  // Shuffle pool with seed based on levelId
  const seed = levelId * 12345 + 67890;
  const shuffled = seededShuffle(pool, seed);

  // Fill tubes
  const filledTubes = numTubes - emptyTubes;
  const tubes: TubeState[] = [];

  for (let i = 0; i < filledTubes; i++) {
    const segments = shuffled.slice(i * tubeCapacity, (i + 1) * tubeCapacity);
    tubes.push({ segments, capacity: tubeCapacity });
  }

  // Add empty tubes
  for (let i = 0; i < emptyTubes; i++) {
    tubes.push({ segments: [], capacity: tubeCapacity });
  }

  return {
    id: levelId,
    difficulty,
    numColors,
    numTubes,
    tubes,
    tubeCapacity,
  };
}

export function isTubeComplete(tube: TubeState): boolean {
  if (tube.segments.length !== tube.capacity) return false;
  return tube.segments.every((s) => s === tube.segments[0]);
}

export function isTubeEmpty(tube: TubeState): boolean {
  return tube.segments.length === 0;
}

export function getTubeTopColor(tube: TubeState): GameColor | null {
  if (tube.segments.length === 0) return null;
  return tube.segments[tube.segments.length - 1];
}

export function getTopColorCount(tube: TubeState): number {
  const topColor = getTubeTopColor(tube);
  if (!topColor) return 0;
  let count = 0;
  for (let i = tube.segments.length - 1; i >= 0; i--) {
    if (tube.segments[i] === topColor) count++;
    else break;
  }
  return count;
}

export function canPour(from: TubeState, to: TubeState): boolean {
  if (from.segments.length === 0) return false;
  if (isTubeComplete(from)) return false;

  const fromTopColor = getTubeTopColor(from)!;
  const toTopColor = getTubeTopColor(to);

  if (to.segments.length >= to.capacity) return false;

  // Can pour if destination is empty or destination top matches source top
  if (toTopColor !== null && toTopColor !== fromTopColor) return false;

  return true;
}

export function performPour(
  tubes: TubeState[],
  fromIndex: number,
  toIndex: number,
): TubeState[] {
  const from = tubes[fromIndex];
  const to = tubes[toIndex];

  if (!canPour(from, to)) return tubes;

  const newTubes = tubes.map((t) => ({ ...t, segments: [...t.segments] }));
  const newFrom = newTubes[fromIndex];
  const newTo = newTubes[toIndex];

  const moveable = getTopColorCount(from);
  const available = to.capacity - to.segments.length;
  const amount = Math.min(moveable, available);

  // Remove from source
  const removed = newFrom.segments.splice(
    newFrom.segments.length - amount,
    amount,
  );
  // Add to destination
  newTo.segments.push(...removed);

  return newTubes;
}

export function isLevelComplete(tubes: TubeState[]): boolean {
  return tubes.every((t) => isTubeEmpty(t) || isTubeComplete(t));
}
