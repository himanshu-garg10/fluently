"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  RotateCcw,
  Check,
  Loader2,
  AlertCircle,
  Repeat,
  Timer,
  ListOrdered,
  Waves,
  Ear,
  ArrowUpRight,
} from "lucide-react";
import { LEVELS, levelInfo } from "@/lib/levels";
import { PARAGRAPHS, TECHNIQUE_NAMES } from "@/lib/paragraphs";
import { useAppStore, bestScore, lastScore } from "@/lib/store";
import {
  speak,
  stopSpeaking,
  transcribe,
  sttSupported,
  compareSpeech,
  wordDiff,
  fluencyMetrics,
  type ComparisonResult,
  type WordDiff,
  type FluencyMetrics,
} from "@/lib/web-speech";
import { useRecorder } from "@/hooks/use-recorder";
import { cn, formatSeconds } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScoreRing } from "@/components/score-ring";
import { Ink, Reveal, Waveform, ScoreTrend, MicButton } from "@/components/primitives";

type Phase = "idle" | "recording" | "transcribing" | "result" | "error";

const SPEEDS = [0.5, 0.75, 0.95, 1.1] as const;

/** Split into sentences for "listen to just this one." */
function splitSentences(text: string): string[] {
  return text
    .replace(/([.!?])(?=\s)/g, "$1|")
    .split("|")
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

const STATUS_STYLE: Record<string, string> = {
  hit: "text-emerald-700 dark:text-emerald-400",
  soft: "text-amber-700 dark:text-amber-400",
  miss: "text-rose-600 dark:text-rose-400",
};

export function PracticeClient() {
  const [level, setLevel] = useState("basic");
  const items = useMemo(
    () => PARAGRAPHS.filter((p) => p.level === level),
    [level],
  );
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "");
  const paragraph = PARAGRAPHS.find((p) => p.id === selectedId) ?? items[0];

  const [rate, setRate] = useState(0.95);
  const [speaking, setSpeaking] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [diff, setDiff] = useState<WordDiff | null>(null);
  const [metrics, setMetrics] = useState<FluencyMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  // shadowing state
  const [shadowing, setShadowing] = useState(false);
  const [sIdx, setSIdx] = useState(0);
  const [speedTier, setSpeedTier] = useState(0); // 0..2

  const recorder = useRecorder();
  const { records, addRecord, addSeconds, logMissed, settings } = useAppStore();

  const info = levelInfo(paragraph.level);
  const best = bestScore(records, paragraph.id);
  const last = lastScore(records, paragraph.id);
  const sentences = useMemo(() => splitSentences(paragraph.text), [paragraph.text]);
  const shadowSpeeds = [0.6, 0.8, 1.0];
  const trendScores = useMemo(
    () => (records[paragraph.id] ?? []).slice(0, 8).reverse().map((r) => r.score),
    [records, paragraph.id],
  );

  function chooseLevel(next: string) {
    setLevel(next);
    const first = PARAGRAPHS.find((p) => p.level === next);
    setSelectedId(first?.id ?? "");
    resetSession();
  }

  function resetSession() {
    stopSpeaking();
    setSpeaking(false);
    setPhase("idle");
    setTranscript("");
    setResult(null);
    setDiff(null);
    setMetrics(null);
    setError(null);
    setSIdx(0);
    setSpeedTier(0);
    recorder.cancel();
  }

  function listen() {
    stopSpeaking();
    setSpeaking(true);
    const ok = speak(paragraph.text, {
      rate,
      voice: settings.voice,
      onEnd: () => setSpeaking(false),
    });
    if (!ok) {
      setSpeaking(false);
      setError("This browser has no speech voices. Try Chrome or Edge for model audio.");
    }
  }

  function listenSentence(i: number) {
    stopSpeaking();
    setSpeaking(true);
    speak(sentences[i], { rate, voice: settings.voice, onEnd: () => setSpeaking(false) });
  }

  /* ── Shadowing ─────────────────────────────────────────── */
  function shadowPlay() {
    stopSpeaking();
    setSpeaking(true);
    speak(sentences[sIdx], {
      rate: shadowSpeeds[speedTier],
      voice: settings.voice,
      onEnd: () => setSpeaking(false),
    });
  }

  const lastTranscriptionRef = useRef("");
  const elapsedAtStopRef = useRef(0);

  async function beginTranscription() {
    if (!sttSupported()) {
      setError(
        "This browser can't transcribe live — recording still works, but scoring will be manual. Chrome or Edge are best.",
      );
      return;
    }
    try {
      const { text } = await transcribe((partial) => {
        lastTranscriptionRef.current = partial;
        setTranscript(partial);
      });
      if (text) lastTranscriptionRef.current = text;
    } catch (e: any) {
      if (e?.message === "stt-not-allowed") {
        setError("Microphone permission was denied — allow the mic to be scored automatically.");
      }
    }
  }

  async function startRecording() {
    if (phase === "recording") return;
    stopSpeaking();
    setSpeaking(false);
    setShadowing(false);
    lastTranscriptionRef.current = "";
    elapsedAtStopRef.current = 0;
    setPhase("recording");
    await recorder.start();
    beginTranscription();
  }

  async function stopRecording() {
    const stoppedAt = Math.round(recorder.elapsed) || 0;
    elapsedAtStopRef.current = stoppedAt;
    await recorder.stop();
    setPhase("transcribing");
    await new Promise((r) => setTimeout(r, 300));
    const text = lastTranscriptionRef.current.trim();
    if (!text) {
      setError(
        sttSupported()
          ? "We didn't catch any words to compare. Check your microphone and try again."
          : "Auto-scoring needs live transcription (Chrome or Edge). Your recording is saved — play it back and compare with the model.",
      );
      setPhase("error");
      return;
    }
    const cmp = compareSpeech(paragraph.text, text);
    const d = wordDiff(paragraph.text, text);
    const m = fluencyMetrics(text, stoppedAt);
    setResult(cmp);
    setDiff(d);
    setMetrics(m);
    addRecord(paragraph.id, {
      date: Date.now(),
      score: cmp.score,
      technique: paragraph.technique ?? 0,
    });
    addSeconds(Math.max(10, stoppedAt));
    // tally the words that slipped, for the "most-missed" view
    const words = paragraph.text.split(/\s+/).filter(Boolean);
    const missed = d.words
      .map((st, idx) => (st === "miss" ? words[idx] : null))
      .filter((w): w is string => Boolean(w));
    if (missed.length) logMissed(missed);
    setPhase("result");
  }

  const displayWords = useMemo(
    () => paragraph.text.split(/\s+/).filter(Boolean),
    [paragraph.text],
  );

  /* ───────────────────────────────────────────────────────── */

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:py-10 sm:pb-10">
      {/* Header */}
      <Reveal>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Practice <Ink>out loud</Ink>
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Pick a paragraph, listen to the model, then record yourself. No
              level to clear — just pick where you want to practice today.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <Button
                key={l.id}
                variant={level === l.id ? "default" : "outline"}
                size="sm"
                onClick={() => chooseLevel(l.id)}
              >
                {l.name}
              </Button>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Paragraph list */}
        <div className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {info.name} · {items.length} pieces
          </h2>
          {items.map((p) => {
            const b = bestScore(records, p.id);
            const active = p.id === paragraph.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedId(p.id);
                  resetSession();
                }}
                className={cn(
                  "press w-full rounded-xl border bg-card p-4 text-left transition-all hover:bg-accent/50",
                  active && "border-primary ring-2 ring-primary/20",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{p.title}</span>
                  {b !== null ? (
                    <Badge variant={b >= 85 ? "default" : "secondary"}>{b}%</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">new</span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {p.text.slice(0, 90)}…
                </p>
                {p.technique && (
                  <p className="mt-1.5 text-[11px] font-medium text-primary">
                    {TECHNIQUE_NAMES[p.technique]}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Main panel */}
        <div className="space-y-5">
          <Reveal>
            <Card className="rounded-xl">
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge variant="outline" className="mb-1.5">
                      {info.name}
                    </Badge>
                    <h3 className="font-display text-xl font-semibold">
                      {paragraph.title}
                    </h3>
                  </div>
                  {best !== null && (
                    <div className="text-right text-xs text-muted-foreground">
                      <div>
                        Best <span className="font-semibold text-foreground">{best}%</span>
                      </div>
                      {last !== null && last !== best && (
                        <div>
                          Last{" "}
                          <span className="font-semibold text-foreground">{last}%</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* The text as tappable sentences */}
                <div className="mt-4 rounded-lg bg-muted/40 p-4">
                  <p className="text-[15px] leading-7 text-foreground/90">
                    {sentences.map((s, i) => (
                      <span key={i}>
                        <button
                          onClick={() => listenSentence(i)}
                          className="group -mx-1 rounded px-1 text-left transition-colors hover:bg-accent"
                          aria-label={`Play sentence ${i + 1}`}
                        >
                          {s}
                        </button>{" "}
                      </span>
                    ))}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Tap any sentence to hear just that one.
                  </p>
                </div>

                {/* Playback controls */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={listen} disabled={speaking} className="press">
                    <Play className="size-4" /> {speaking ? "Speaking…" : "Play all"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => stopSpeaking()}>
                    <Pause className="size-4" /> Stop
                  </Button>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Pace</span>
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        onClick={() => setRate(s)}
                        className={cn(
                          "press rounded-md px-2 py-1 text-xs font-medium transition-colors",
                          rate === s
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Reveal>

          {/* Shadowing mode */}
          <Card className="rounded-xl border-dashed">
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Timer className="size-4.5 text-primary" />
                  <h3 className="font-semibold">Shadowing mode</h3>
                </div>
                <Button
                  size="sm"
                  variant={shadowing ? "default" : "outline"}
                  onClick={() => {
                    setShadowing((v) => !v);
                    if (shadowing) stopSpeaking();
                    setSIdx(0);
                    setSpeedTier(0);
                  }}
                >
                  {shadowing ? "Off" : "Turn on"}
                </Button>
              </div>

              {shadowing && (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      Sentence {sIdx + 1} of {sentences.length}
                    </span>
                    <div className="ml-auto flex items-center gap-1">
                      <span className="mr-1 text-xs text-muted-foreground">Speed up:</span>
                      {[0, 1, 2].map((t) => (
                        <button
                          key={t}
                          onClick={() => setSpeedTier(t)}
                          className={cn(
                            "press rounded-md px-2 py-1 text-xs font-medium",
                            speedTier === t
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {shadowSpeeds[t]}×
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border bg-muted/40 p-4">
                    <p className="text-[15px] leading-7">“{sentences[sIdx]}”</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" className="press" onClick={shadowPlay} disabled={speaking}>
                        <Volume2 className="size-4" />
                        {speaking ? "Speaking…" : "Hear it"}
                      </Button>
                      <Button size="sm" variant="outline" onClick={shadowPlay}>
                        <Repeat className="size-4" /> Repeat
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          stopSpeaking();
                          setSIdx((i) => Math.min(i + 1, sentences.length - 1));
                          setSpeedTier(0);
                        }}
                      >
                        <Check className="size-4" /> Next sentence
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Listen at {shadowSpeeds[speedTier]}×, then say it back out loud. When
                    it feels easy, tap a faster speed and try the same line again.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recorder */}
          <Card className="rounded-xl">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Your turn</h3>
                {recorder.audioUrl && phase !== "recording" && (
                  <Button size="sm" variant="ghost" onClick={() => recorder.cancel()}>
                    <RotateCcw className="size-4" /> Clear
                  </Button>
                )}
              </div>

              {(phase !== "recording" && !recorder.audioUrl) && (
                <div className="flex flex-col items-center gap-3 py-5">
                  <MicButton recording={false} onClick={startRecording} />
                  <p className="max-w-xs text-center text-sm text-muted-foreground">
                    Tap to record. Say the whole piece out loud, at your own pace.
                  </p>
                </div>
              )}

              {phase === "recording" && (
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/5 p-5">
                  <div className="flex flex-col items-center gap-3">
                    <MicButton recording onClick={stopRecording} />
                    <Waveform level={recorder.level} className="w-full max-w-sm" />
                    <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400">
                      <span className="font-medium">Recording · {formatSeconds(recorder.elapsed)}</span>
                    </div>
                    <p className="line-clamp-2 text-center text-xs text-muted-foreground">
                      {transcript || "Listening…"}
                    </p>
                  </div>
                </div>
              )}

              {phase === "transcribing" && (
                <div className="mt-4 flex items-center gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
                  <Loader2 className="size-4 animate-spin text-primary" />
                  Listening finished — checking your words…
                </div>
              )}

              {(error || recorder.error) && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error ?? recorder.error}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Result */}
          {phase === "result" && result && diff && metrics && (
            <Reveal>
              <Card className="rounded-xl border-primary/30">
                <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
                  <div className="flex flex-col items-center gap-2">
                    <ScoreRing value={result.score} label="match" />
                    <div className="text-center text-xs text-muted-foreground">
                      {result.score >= 85
                        ? "Word-for-word."
                        : result.score >= 65
                          ? "Close. A few to fix."
                          : "Good start. Run it again."}
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    {/* word-level diff */}
                    <div>
                      <div className="mb-2 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><span className="size-2.5 rounded-full bg-emerald-500" /> said it</span>
                        <span className="flex items-center gap-1"><span className="size-2.5 rounded-full bg-amber-500" /> close</span>
                        <span className="flex items-center gap-1"><span className="size-2.5 rounded-full bg-rose-500" /> missed</span>
                      </div>
                      <p className="text-[15px] leading-8">
                        {displayWords.map((w, i) => {
                          const st = diff.words[i];
                          return (
                            <span key={i} className={cn(st && STATUS_STYLE[st])}>
                              {w}{" "}
                            </span>
                          );
                        })}
                      </p>
                    </div>

                    {/* fluency metrics */}
                    <div className="grid grid-cols-3 gap-2">
                      <Metric label="words / min" value={String(metrics.wordsPerMinute)} icon={<Waves className="size-3.5" />} />
                      <Metric label="fillers" value={String(metrics.fillers)} icon={<Ear className="size-3.5" />} />
                      <Metric label="pauses" value={String(metrics.pauses)} icon={<Timer className="size-3.5" />} />
                    </div>

                    {/* record & compare side by side */}
                    {recorder.audioUrl && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          Record &amp; compare
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <ComparePane label="Model" onPlay={listen} />
                          <ComparePane
                            label="You"
                            audioUrl={recorder.audioUrl}
                          />
                        </div>
                      </div>
                    )}

                    {/* trend */}
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        This paragraph, last {trendScores.length}
                      </p>
                      <ScoreTrend scores={trendScores} />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" className="press" onClick={() => startRecording()}>
                        <Repeat className="size-4" /> Retry
                      </Button>
                      <Button size="sm" variant="secondary" onClick={listen}>
                        <Play className="size-4" /> Model again
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const next = PARAGRAPHS.find(
                            (p) => p.id !== paragraph.id && p.level === paragraph.level,
                          );
                          if (next) {
                            setSelectedId(next.id);
                            resetSession();
                          }
                        }}
                      >
                        <Check className="size-4" /> Next paragraph
                      </Button>
                      {result.score >= 80 && paragraph.level !== "hard" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-primary"
                          onClick={() =>
                            chooseLevel(
                              paragraph.level === "basic" ? "good" : "hard",
                            )
                          }
                        >
                          <ArrowUpRight className="size-4" /> Ready for a harder one
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          )}

          {/* Progress */}
          <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-4 text-sm">
            <Repeat className="size-4 shrink-0 text-primary" />
            <div className="flex-1">
              <p className="text-muted-foreground">
                Progress on this piece (best of {records[paragraph.id]?.length ?? 0} tries)
              </p>
              <Progress value={best ?? 0} className="mt-1.5" indicatorClassName="bg-primary" />
            </div>
            <span className="w-10 text-right font-semibold">{best ?? 0}%</span>
          </div>
        </div>
      </div>

      {/* Next up — after any completed action, show where to go */}
      <div className="mt-8">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Next up
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/techniques"
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Waves className="size-4" />
            </span>
            <span className="flex-1">
              <span className="block font-medium">Do the drills</span>
              <span className="text-xs text-muted-foreground">Breathing, shadowing, twisters</span>
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/ai-speak"
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Ear className="size-4" />
            </span>
            <span className="flex-1">
              <span className="block font-medium">Talk to the AI</span>
              <span className="text-xs text-muted-foreground">Real conversation, out loud</span>
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-muted/40 p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-1 font-display text-xl font-semibold">{value}</div>
    </div>
  );
}

function ComparePane({
  label,
  onPlay,
  audioUrl,
}: {
  label: string;
  onPlay?: () => void;
  audioUrl?: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {onPlay && (
          <Button size="sm" variant="outline" className="press h-7" onClick={onPlay}>
            <Play className="size-3.5" /> Play
          </Button>
        )}
      </div>
      {audioUrl && (
        <audio controls src={audioUrl} className="mt-2 h-8 w-full" />
      )}
    </div>
  );
}
