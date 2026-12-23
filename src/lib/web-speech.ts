import { clamp } from "./utils";

/* ── Text-to-Speech ──────────────────────────────────────── */

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function englishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !ttsSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith("en"))
    .sort((a, b) => Number(b.localService) - Number(a.localService));
}

let voiceCache: SpeechSynthesisVoice[] = [];
if (typeof window !== "undefined" && ttsSupported()) {
  const load = () => {
    voiceCache = englishVoices();
  };
  load();
  window.speechSynthesis.onvoiceschanged = load;
}

export function listEnglishVoices(): SpeechSynthesisVoice[] {
  if (voiceCache.length) return voiceCache;
  return englishVoices();
}

export type Accent = "neutral" | "indian" | "us" | "uk";

export interface TtsOptions {
  voice?: string; // voice.name
  /** When no explicit voice is set, prefer a voice matching this accent. */
  accent?: Accent;
  rate?: number; // 0.2–2
  pitch?: number; // 0–2
  lang?: string;
  onEnd?: () => void;
}

/** Pick an installed voice that matches a target accent, or undefined. */
export function accentVoice(accent?: Accent): SpeechSynthesisVoice | undefined {
  if (!accent || accent === "neutral") return undefined;
  const want =
    accent === "indian" ? "en-in" : accent === "uk" ? "en-gb" : "en-us";
  const voices = listEnglishVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().replace("_", "-") === want) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(want.slice(0, 3)))
  );
}

export function speak(text: string, opts: TtsOptions = {}) {
  if (!ttsSupported()) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const named =
    (opts.voice &&
      listEnglishVoices().find((v) => v.name === opts.voice)) ||
    accentVoice(opts.accent);
  utter.lang =
    opts.lang ??
    (opts.accent === "indian"
      ? "en-IN"
      : opts.accent === "uk"
        ? "en-GB"
        : "en-US");
  utter.rate = clamp(opts.rate ?? 0.95, 0.2, 2);
  utter.pitch = clamp(opts.pitch ?? 1, 0, 2);
  if (named) utter.voice = named;
  utter.onend = () => opts.onEnd?.();
  utter.onerror = () => opts.onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/* ── Microphone recording (MediaRecorder) ────────────────── */

export interface RecordingSession {
  stop: () => Promise<string>; // resolves to a .webm data-URL
  cancel: () => void;
}

export function startRecording(onChunkBytes?: (bytes: number) => void) {
  const stream = navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
  return stream.then((s) => {
    const recorder = new MediaRecorder(s, {
      mimeType: pickMime(),
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) {
        chunks.push(e.data);
        onChunkBytes?.(e.data.size);
      }
    };
    recorder.start(250);
    return {
      stop: async () => {
        const done = new Promise<void>((resolve) => {
          recorder.onstop = () => resolve();
        });
        recorder.stop();
        await done;
        s.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        return await blobToDataURL(blob);
      },
      cancel: () => {
        recorder.onstop = () => s.getTracks().forEach((t) => t.stop());
        recorder.stop();
      },
    } satisfies RecordingSession;
  });
}

function pickMime() {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c))
      return c;
  }
  return "";
}

function blobToDataURL(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/* ── Speech-to-text (Web Speech API) ─────────────────────── */

export function sttSupported() {
  return (
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
  );
}

export interface Transcription {
  text: string;
  /** 0–1 confidence, lower is better; undefined if unsupported. */
  confidence?: number;
}

export function transcribe(
  onInterim?: (partial: string) => void,
): Promise<Transcription> {
  if (!sttSupported()) return Promise.reject(new Error("stt-unsupported"));
  const SR =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;
  const rec = new SR();
  rec.lang = "en-US";
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  return new Promise<Transcription>((resolve, reject) => {
    let finalText = "";
    rec.onresult = (e: any) => {
      finalText = e.results[0][0].transcript.trim();
      const conf = e.results[0][0].confidence;
      if (conf !== undefined && conf < 1) {
        // store for final
        (rec as any)._confidence = conf;
      }
      onInterim?.(finalText);
    };
    rec.onerror = (e: any) => reject(new Error(`stt-${e.error}`));
    rec.onend = () => {
      resolve({
        text: finalText.trim(),
        confidence: (rec as any)._confidence,
      });
    };
    try {
      rec.start();
    } catch {
      reject(new Error("stt-start-failed"));
    }
  });
}

/* ── Word scoring ─────────────────────────────────────────── */

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "is", "are", "was", "were",
  "in", "on", "at", "to", "of", "for", "it", "i", "my", "your", "as",
]);

export interface ComparisonResult {
  /** 0–100 similarity of spoken vs target */
  score: number;
  /** true when every target word (ignoring case/punctuation) appeared in order in the transcript */
  orderMatched: boolean;
  missing: string[];
  extra: string[];
  transcriptClean: string;
  targetClean: string;
}

function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Order-preserving similarity: target words that appear in sequence within
 * the transcript. Robust to filler words the speaker added in real speech.
 */
export function compareSpeech(target: string, spoken: string): ComparisonResult {
  const t = normalize(target);
  const s = normalize(spoken);
  let i = 0;
  let matched = 0;
  const usedInS = new Array(s.length).fill(false);
  for (const word of s) {
    if (i < t.length && t[i] === word) {
      matched++;
      usedInS[i] = true;
      i++;
    }
  }
  const missing = t.slice(i);
  const extra = s.filter((w, idx) => !usedInS[idx] && !STOP_WORDS.has(w));
  const denominator = Math.max(t.length, s.length, 1);
  const score = Math.round((matched / denominator) * 100);
  return {
    score,
    orderMatched: missing.length === 0,
    missing,
    extra,
    transcriptClean: spoken.trim(),
    targetClean: target.trim(),
  };
}

/* ── Per-word diff (green / yellow / red) ─────────────────── */
/* For each target word, decide: said it (hit), said a close
   version (soft), or missed it (miss). Fuzzy only for words of
   4+ letters, edit distance 1, so real typos count as "close." */

export type WordStatus = "hit" | "soft" | "miss";
export interface WordDiff {
  words: WordStatus[]; // one per normalized target word
  matched: number;
  soft: number;
  missed: number;
}

function levenshtein(a: string, b: string): number {
  const m = a.length,
    n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const cur = dp[j];
      dp[j] = Math.min(
        dp[j] + 1,
        dp[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      prev = cur;
    }
  }
  return dp[n];
}

export function wordDiff(target: string, spoken: string): WordDiff {
  const t = normalize(target);
  const s = normalize(spoken);
  const sSet = new Set(s);
  const words: WordStatus[] = t.map((tw) => {
    if (sSet.has(tw)) return "hit";
    if (tw.length >= 4) {
      const close = s.some((sw) => sw !== tw && levenshtein(tw, sw) <= 1);
      if (close) return "soft";
    }
    return "miss";
  });
  return {
    words,
    matched: words.filter((w) => w === "hit").length,
    soft: words.filter((w) => w === "soft").length,
    missed: words.filter((w) => w === "miss").length,
  };
}

/* ── Fluency metrics, all computed on-device ─────────────── */

export const FILLERS = new Set([
  "uh", "um", "uhm", "erm", "er", "mmm", "mm", "mhm", "mmh", "ah", "ahh",
]);

export interface FluencyMetrics {
  wordsPerMinute: number;
  fillers: number;
  /** estimated silent pauses (idle time that was not words) */
  pauses: number;
  spokenWords: number;
}

export function fluencyMetrics(transcript: string, elapsedSec: number): FluencyMetrics {
  const words = normalize(transcript);
  const spokenWords = words.length;
  const minutes = Math.max(elapsedSec, 1) / 60;
  const wordsPerMinute = Math.round(spokenWords / minutes);
  const fillers = words.filter((w) => FILLERS.has(w)).length;
  // A comfortable reading pace is roughly 3 words/sec; the gap between
  // the time that implies and the actual elapsed time is silence we count.
  const estActiveSec = spokenWords / 3;
  const idleSec = Math.max(0, elapsedSec - estActiveSec);
  const pauses = Math.round(idleSec / 0.7);
  return { wordsPerMinute, fillers, pauses, spokenWords };
}
