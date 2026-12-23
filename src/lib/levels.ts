import type { Level, LevelInfo } from "./types";

export const LEVELS: LevelInfo[] = [
  {
    id: "basic",
    name: "Basic",
    tagline: "Everyday English, no jargon",
    description:
      "Short, natural sentences about daily life. Simple words only — the right place to start.",
    accent: "from-emerald-500/15 to-emerald-500/5 text-emerald-700 dark:text-emerald-400",
  },
  {
    id: "good",
    name: "Good",
    tagline: "Clear, confident, more words",
    description:
      "Fuller sentences and a few tougher words. For when the basics feel easy.",
    accent: "from-amber-500/15 to-amber-500/5 text-amber-700 dark:text-amber-400",
  },
  {
    id: "hard",
    name: "Hard",
    tagline: "Rich language, big ideas",
    description:
      "Vivid descriptions and abstract ideas with demanding vocabulary. Built for practice, not tests.",
    accent: "from-rose-500/15 to-rose-500/5 text-rose-700 dark:text-rose-400",
  },
];

export const levelOrder: Level[] = ["basic", "good", "hard"];

export function levelInfo(id: Level): LevelInfo {
  return LEVELS.find((l) => l.id === id)!;
}

export function levelOfTechnique(techNo: number): Level {
  if (techNo <= 2) return "basic";
  if (techNo <= 4) return "good";
  return "hard";
}
