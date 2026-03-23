export const LEVELS = {
  easy: {
    key: "easy",
    label: "Easy",
    gridSize: 14,
    tickMs: 180,
  },
  medium: {
    key: "medium",
    label: "Medium",
    gridSize: 16,
    tickMs: 140,
  },
  hard: {
    key: "hard",
    label: "Hard",
    gridSize: 20,
    tickMs: 100,
  },
};

export const DEFAULT_LEVEL = "medium";

export function getLevelConfig(levelKey) {
  return LEVELS[levelKey] ?? LEVELS[DEFAULT_LEVEL];
}
