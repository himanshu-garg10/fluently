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
}

interface AppStore {
  settings: Settings;
  records: Record<string, PracticeRecord[]>; // paragraphId -> best-first list
  chatLog: ChatSessionRecord[];
  totalSeconds: number;

  setSettings: (patch: Partial<Settings>) => void;
  addRecord: (paragraphId: string, record: PracticeRecord) => void;
  addChatLog: (record: ChatSessionRecord) => void;
  addSeconds: (n: number) => void;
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
};

const DEFAULT_RECORDS: Record<string, PracticeRecord[]> = {};
const DEFAULT_CHAT_LOG: ChatSessionRecord[] = [];
const DEFAULT_TOTAL_SECONDS = 0;

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      records: DEFAULT_RECORDS,
      chatLog: DEFAULT_CHAT_LOG,
      totalSeconds: DEFAULT_TOTAL_SECONDS,

      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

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
        }),
    }),
    {
      name: "fluently-store",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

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
