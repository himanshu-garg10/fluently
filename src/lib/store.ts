import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getSupabase } from "@/lib/supabase";

export interface PracticeRecord {
  score: number;
  technique: number;
  /** epoch ms */
  date: number;
}

export interface ChatSessionRecord {
  /** epoch ms */
  date: number;
  turns: number;
  rating?: number;
  topic: string;
}

export interface Settings {
  provider: "none" | "openai" | "anthropic";
  apiKey: string;
  model: string;
  /** speechSynthesis voice name (empty = browser default) */
  voice: string;
  rate: number; // 0.2 – 2
  autoPlayReplies: boolean;
  /** target accent the TTS replies toward */
  accent: "neutral" | "indian" | "us" | "uk";
  /** show plain-Hindi (Hinglish) meaning of harder words on the Talk page */
  hinglish: boolean;
}

interface AppStore {
  settings: Settings;
  records: Record<string, PracticeRecord[]>; // paragraphId -> best-first list
  chatLog: ChatSessionRecord[];
  totalSeconds: number;
  /** word -> times missed across recent attempts (rolling tally) */
  missedWords: Record<string, number>;

  setSettings: (patch: Partial<Settings>) => void;
  addRecord: (paragraphId: string, record: PracticeRecord) => void;
  addChatLog: (record: ChatSessionRecord) => void;
  addSeconds: (n: number) => void;
  /** Tally the words a learner missed this attempt; keeps a rolling max-200 list. */
  logMissed: (words: string[]) => void;
  resetProgress: () => void;
  /** Optional: mirror progress to Supabase if configured. Silent no-op otherwise. */
  syncNow?: () => Promise<void>;
}

const DEFAULT_SETTINGS: Settings = {
  provider: "none",
  apiKey: "",
  model: "gpt-4o-mini",
  voice: "",
  rate: 0.95,
  autoPlayReplies: true,
  accent: "neutral",
  hinglish: false,
};

const DEFAULT_RECORDS: Record<string, PracticeRecord[]> = {};
const DEFAULT_CHAT_LOG: ChatSessionRecord[] = [];
const DEFAULT_TOTAL_SECONDS = 0;
const DEFAULT_MISSED: Record<string, number> = {};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      records: DEFAULT_RECORDS,
      chatLog: DEFAULT_CHAT_LOG,
      totalSeconds: DEFAULT_TOTAL_SECONDS,
      missedWords: DEFAULT_MISSED,

      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      logMissed: (words) =>
        set((s) => {
          const next = { ...s.missedWords };
          for (const w of words) next[w] = (next[w] ?? 0) + 1;
          // keep the tally bounded
          const keys = Object.keys(next);
          if (keys.length > 200) {
            keys
              .sort((a, b) => next[a] - next[b])
              .slice(0, keys.length - 200)
              .forEach((k) => delete next[k]);
          }
          return { missedWords: next };
        }),

      addRecord: (paragraphId, record) =>
        set((s) => {
          const list = s.records[paragraphId] ?? [];
          const next = [record, ...list].slice(0, 50);
          return {
            records: { ...s.records, [paragraphId]: next },
          };
        }),

      addChatLog: (record) =>
        set((s) => ({
          chatLog: [record, ...s.chatLog].slice(0, 100),
          totalSeconds: s.totalSeconds + record.turns * 20,
        })),

      addSeconds: (n) =>
        set((s) => ({ totalSeconds: s.totalSeconds + n })),

      resetProgress: () =>
        set({
          records: {},
          chatLog: [],
          totalSeconds: 0,
          missedWords: {},
        }),
    }),
    {
      name: "fluently-store",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persisted: any, _version: number) => {
        // Older saves (v1) predate accent + hinglish — fill their defaults.
        if (persisted?.settings && !("accent" in persisted.settings)) {
          persisted.settings.accent = "neutral";
          persisted.settings.hinglish = false;
        }
        return { ...DEFAULT_SETTINGS_FALLBACK, ...persisted };
      },
    },
  ),
);

const DEFAULT_SETTINGS_FALLBACK = {
  settings: DEFAULT_SETTINGS,
  records: DEFAULT_RECORDS,
  chatLog: DEFAULT_CHAT_LOG,
  totalSeconds: DEFAULT_TOTAL_SECONDS,
  missedWords: DEFAULT_MISSED,
};

/** Best (max) score for a paragraph, or null if none yet. */
export function bestScore(
  records: Record<string, PracticeRecord[]>,
  id: string,
): number | null {
  const list = records[id];
  if (!list?.length) return null;
  return Math.max(...list.map((r) => r.score));
}

/** Most recent attempt score, or null. */
export function lastScore(
  records: Record<string, PracticeRecord[]>,
  id: string,
): number | null {
  const list = records[id];
  if (!list?.length) return null;
  return list[0].score;
}

/**
 * Push the current progress to Supabase when a connection is configured.
 * Kept separate from the store so a missing backend never breaks local use.
 */
export async function syncProgress() {
  const sb = getSupabase();
  if (!sb) return;
  const deviceId = "browser-" + (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2));
  const state = useAppStore.getState();

  for (const [paragraphId, list] of Object.entries(state.records)) {
    for (const r of list.slice(0, 3)) {
      await sb.from("practice_records").upsert({
        device_id: deviceId,
        paragraph_id: paragraphId,
        score: r.score,
        technique: r.technique,
        created_at: r.date,
      });
    }
  }
}
