export type Level = "basic" | "good" | "hard";

export type TechniqueFocus =
  | "breathing"
  | "articulation"
  | "intonation"
  | "fluency"
  | "pronunciation"
  | "shadowing"
  | "confidence";

export interface Technique {
  id: string;
  title: string;
  level: "Starter" | "Intermediate" | "Advanced";
  focus: TechniqueFocus;
  short: string;
  detail: string;
  /** "tip:" | "demo:" | "steps:" — demo is a TTS spoken demonstration, steps render a numbered list */
  steps: string[];
}

export interface Paragraph {
  id: string;
  level: Level;
  title: string;
  text: string;
  /** 1–5; 5 = slowest, most careful reading. */
  technique?: number;
}

export interface LevelInfo {
  id: Level;
  name: string;
  tagline: string;
  description: string;
  accent: string; // tailwind color classes
}
