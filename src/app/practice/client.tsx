"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  Square,
  Play,
  Pause,
  Volume2,
  RotateCcw,
  Check,
  Loader2,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Repeat,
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
  type ComparisonResult,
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

type Phase = "idle" | "recording" | "transcribing" | "result" | "error";

export function PracticeClient() {
  const [level, setLevel] = useState("basic");
  const items = useMemo(
    () => PARAGRAPHS.filter((p) => p.level === level),
    [level],
  );
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "");
  const paragraph =
    PARAGRAPHS.find((p) => p.id === selectedId) ?? items[0];

  const [rate, setRate] = useState(0.95);
  const [speaking, setSpeaking] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorder = useRecorder();
  const { records, addRecord, addSeconds, settings } = useAppStore();

  const info = levelInfo(paragraph.level);
  const best = bestScore(records, paragraph.id);
  const last = lastScore(records, paragraph.id);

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
    setError(null);
    recorder.cancel();
  }

  async function listen() {
    stopSpeaking();
    setSpeaking(true);
    const ok = speak(paragraph.text, {
      rate,
      voice: settings.voice,
      onEnd: () => setSpeaking(false),
    });
    if (!ok) {
      setSpeaking(false);
      setError(
        "This browser has no speech voices. Try Chrome or Edge for the model audio.",
      );
    }
  }

  const lastTranscriptionRef = useRef("");
  const elapsedAtStopRef = useRef(0);

  /** Starts live transcription; the final text is scored when recording stops. */
  async function beginTranscription() {
    if (!sttSupported()) {
      setError(
        "This browser can't transcribe speech live — the recording still works, but you'll score it manually. Chrome or Edge work best.",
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
      // Silence or capture errors are expected mid-recording; we score
      // whatever we captured when the user taps stop.
      if (e?.message === "stt-not-allowed") {
        setError("Microphone permission was denied — allow the mic to be scored automatically.");
      }
    }
  }

  async function startRecording() {
    resetSession();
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
    await new Promise((r) => setTimeout(r, 300)); // let final STT results land
    const text = lastTranscriptionRef.current.trim();
    if (!text) {
      setError(
        sttSupported()
          ? "We didn't catch any words to compare. Check your microphone and try again."
          : "Auto-scoring needs a browser with live transcription (Chrome or Edge). Your recording is saved — play it back and compare with the model.",
      );
      setPhase("error");
      return;
    }
    const cmp = compareSpeech(paragraph.text, text);
    setResult(cmp);
    addRecord(paragraph.id, {
      date: Date.now(),
      score: cmp.score,
      technique: paragraph.technique ?? 0,
    });
    addSeconds(Math.max(10, stoppedAt));
    setPhase("result");
  }

  const missingSet = new Set(result?.missing ?? []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Practice out loud
          </h1>
          <p className="text-sm text-muted-foreground">
            Pick a paragraph, listen, then record yourself. No levels to
            clear — just pick where you want to practice today.
          </p>
        </div>
        <div className="flex gap-2">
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

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Paragraph list */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            {info.name} paragraphs · {items.length}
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
                  "w-full rounded-xl border bg-card p-4 text-left transition-all hover:bg-accent",
                  active && "border-primary ring-2 ring-primary/20",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{p.title}</span>
                  {b !== null ? (
                    <Badge variant={b >= 85 ? "default" : "secondary"}>
                      {b}%
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      new
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {p.text.slice(0, 90)}…
                </p>
                {p.technique && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-primary">
                    <Lightbulb className="size-3" />
                    {TECHNIQUE_NAMES[p.technique]}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Main panel */}
        <div className="space-y-5">
          <Card className="rounded-xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge variant="outline" className="mb-1">
                    {info.name}
                  </Badge>
                  <h3 className="text-lg font-semibold">{paragraph.title}</h3>
                </div>
                {best !== null && (
                  <div className="text-right text-xs text-muted-foreground">
                    <div>
                      Best <span className="font-semibold text-foreground">{best}%</span>
                    </div>
                    {last !== null && last !== best && (
                      <div>
                        Last <span className="font-semibold text-foreground">{last}%</span>
                    </div>
                    )}
                  </div>
                )}
              </div>

              {/* Model audio */}
              <div className="mt-4 rounded-lg border bg-muted/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Volume2 className="size-4" /> Model voice
                    {speaking && (
                      <span className="flex items-center gap-1 text-primary">
                        <Loader2 className="size-3 animate-spin" /> speaking…
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    Speed
                    <Slider
                      value={[rate * 100]}
                      min={50}
                      max={150}
                      step={5}
                      onValueChange={(v) => setRate(v[0] / 100)}
                      className="w-24"
                    />
                    <span className="w-9">{Math.round(rate * 100)}%</span>
                  </div>
                </div>
                <p className="mt-3 text-[15px] leading-7 text-foreground/90">
                  {paragraph.text}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={listen}
                    disabled={speaking}
                  >
                    <Play className="size-4" /> {speaking ? "Speaking…" : "Play"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => stopSpeaking()}>
                    <Pause className="size-4" /> Stop
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => speak(paragraph.text, { rate: 0.6, voice: settings.voice })}
                  >
                    <Repeat className="size-4" /> Slow version
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recorder */}
          <Card className="rounded-xl">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Your turn — say it out loud</h3>
                {recorder.audioUrl && (
                  <Button size="sm" variant="ghost" onClick={() => recorder.cancel()}>
                    <RotateCcw className="size-4" /> Clear
                  </Button>
                )}
              </div>

              {phase !== "recording" && !recorder.audioUrl && (
                <Button
                  className="mt-4"
                  size="lg"
                  onClick={startRecording}
                >
                  <Mic className="size-5" /> Start recording
                </Button>
              )}

              {phase === "recording" && (
                <div className="mt-4 flex items-center gap-4 rounded-lg border border-rose-500/30 bg-rose-500/5 p-4">
                  <button
                    onClick={stopRecording}
                    className="flex size-14 items-center justify-center rounded-full bg-rose-500 text-white transition-transform hover:scale-105"
                    aria-label="Stop recording"
                  >
                    <Square className="size-5" fill="currentColor" />
                  </button>
                  <div>
                    <p className="font-medium text-rose-600 dark:text-rose-400">
                      Recording… {formatSeconds(recorder.elapsed)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Speak the whole paragraph, then tap the square.
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Live transcription:{" "}
                      <span className="text-foreground">{transcript || "—"}</span>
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

              {recorder.audioUrl && (
                <div className="mt-4">
                  <p className="mb-1 text-sm text-muted-foreground">
                    Your recording:
                  </p>
                  <audio
                    controls
                    src={recorder.audioUrl}
                    className="w-full"
                  />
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
          {phase === "result" && result && (
            <Card className="rounded-xl border-primary/30">
              <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
                <ScoreRing value={result.score} label="match" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    {result.score >= 85
                      ? "Excellent — nearly word-perfect!"
                      : result.score >= 65
                        ? "Good shape — a few words to fix."
                        : "Solid start — let's run it again."}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    We compared your speech word-by-word against the target
                    (order-preserving). Filler words like “um” are ignored.
                  </p>

                  {result.missing.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Words we missed ({result.missing.length})
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {result.missing.slice(0, 14).map((w, i) => (
                          <span
                            key={i}
                            className="rounded-md bg-rose-500/10 px-2 py-0.5 text-sm text-rose-600 dark:text-rose-400"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => startRecording()}>
                      <Repeat className="size-4" /> Retry recording
                    </Button>
                    <Button size="sm" variant="secondary" onClick={listen}>
                      <Play className="size-4" /> Hear the model again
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
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Highlight missing in text */}
          {phase === "result" && result && (
            <Card className="rounded-xl">
              <CardContent className="p-5">
                <h3 className="mb-3 font-semibold">
                  Target with missed words highlighted
                </h3>
                <p className="text-[15px] leading-7">
                  {paragraph.text
                    .toLowerCase()
                    .replace(/[^a-z0-9\s']/g, " ")
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((w, i) =>
                      missingSet.has(w) ? (
                        <span
                          key={i}
                          className="rounded bg-rose-500/15 px-0.5 text-rose-600 dark:text-rose-400"
                        >
                          {w}
                        </span>
                      ) : (
                        <span key={i}>{w} </span>
                      ),
                    )}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Progress */}
          <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-4 text-sm">
            <TrendingUp className="size-4 shrink-0 text-primary" />
            <div className="flex-1">
              <p className="text-muted-foreground">
                Progress on this paragraph (best of {records[paragraph.id]?.length ?? 0} attempts)
              </p>
              <Progress
                value={best ?? 0}
                className="mt-1.5"
                indicatorClassName="bg-primary"
              />
            </div>
            <span className="w-10 text-right font-semibold">{best ?? 0}%</span>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-sm text-muted-foreground">
        Want to practice a different way?{" "}
        <Link href="/techniques" className="text-primary underline">
          See the technique library
        </Link>{" "}
        or{" "}
        <Link href="/ai-speak" className="text-primary underline">
          chat with the AI
        </Link>
        .
      </div>
    </div>
  );
}
