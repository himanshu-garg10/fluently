"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Volume2,
  AlertCircle,
  Ear,
  ArrowUpRight,
  Mic,
  Square,
  Loader2,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { SCENARIOS, type Scenario } from "@/lib/scenarios";
import { useAppStore } from "@/lib/store";
import {
  speak,
  stopSpeaking,
  transcribe,
  sttSupported,
  compareSpeech,
  wordDiff,
  type ComparisonResult,
} from "@/lib/web-speech";
import { useRecorder } from "@/hooks/use-recorder";
import { cn, formatSeconds } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/score-ring";
import { Ink, Reveal, Waveform, MicButton } from "@/components/primitives";

type Level = "basic" | "good" | "hard";

export function ScenariosClient() {
  const [level, setLevel] = useState<Level>("basic");
  const items = useMemo(
    () => SCENARIOS.filter((s) => s.level === level),
    [level],
  );
  const [selected, setSelected] = useState<Scenario>(SCENARIOS[0]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [spoken, setSpoken] = useState("");
  const lastTranscript = useRef("");

  const recorder = useRecorder();
  const { settings, addRecord, addSeconds } = useAppStore();

  function reset() {
    stopSpeaking();
    setRecording(false);
    setResult(null);
    setSpoken("");
    setError(null);
    lastTranscript.current = "";
    recorder.cancel();
  }

  function play(text: string) {
    stopSpeaking();
    speak(text, { voice: settings.voice, accent: settings.accent, rate: 0.92 });
  }

  async function recordLines() {
    if (recording) return;
    reset();
    setRecording(true);
    await recorder.start();
    if (sttSupported()) {
      try {
        const { text } = await transcribe((p) => {
          lastTranscript.current = p;
          setSpoken(p);
        });
        if (text) lastTranscript.current = text;
      } catch (e: any) {
        if (e?.message === "stt-not-allowed")
          setError("Microphone permission was denied.");
      }
    }
  }

  async function stopLines() {
    await recorder.stop();
    setRecording(false);
    setBusy(true);
    await new Promise((r) => setTimeout(r, 300));
    const text = lastTranscript.current.trim();
    setBusy(false);
    if (!text) {
      setError(
        sttSupported()
          ? "We did not catch any words. Check the mic and try again."
          : "Scoring needs live transcription (Chrome or Edge). Your recording is saved below.",
      );
      return;
    }
    const cmp = compareSpeech(selected.lines, text);
    setResult(cmp);
    addRecord(`scenario-${selected.id}`, {
      date: Date.now(),
      score: cmp.score,
      technique: 0,
    });
    addSeconds(30);
  }

  const diff = result ? wordDiff(selected.lines, lastTranscript.current) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:py-10 sm:pb-10">
      <Reveal>
        <div className="mb-7">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Situations you will <Ink>actually face</Ink>
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Eight short scenes from real life. Say the lines out loud, then
            answer the three questions a listener would ask next.
          </p>
        </div>
      </Reveal>

      <div className="mb-6 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            onClick={() => {
              setLevel(l.id as Level);
              reset();
            }}
            className={cn(
              "press rounded-md px-3 py-1.5 text-sm font-medium",
              level === l.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {l.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* scenario list */}
        <div className="space-y-3">
          {items.map((s) => {
            const active = s.id === selected.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelected(s);
                  reset();
                }}
                className={cn(
                  "press w-full rounded-xl border bg-card p-4 text-left transition-all hover:bg-accent/50",
                  active && "border-primary ring-2 ring-primary/20",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{s.title}</span>
                  <Badge variant="outline">{s.level}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {s.context}
                </p>
              </button>
            );
          })}
        </div>

        {/* main */}
        <div className="space-y-5">
          <Reveal>
            <Card className="rounded-xl">
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary">{selected.level}</Badge>
                  <div className="text-sm text-muted-foreground">
                    <Ear className="mr-1 inline size-3.5" />
                    {selected.title}
                  </div>
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold">
                  {selected.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selected.context}
                </p>

                {/* the lines you say */}
                <div className="mt-4 rounded-lg bg-muted/40 p-4">
                  <p className="text-[15px] leading-7">“{selected.lines}”</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" className="press" onClick={() => play(selected.lines)}>
                      <Play className="size-4" /> Listen to the model
                    </Button>
                    {!sttSupported() && (
                      <span className="text-xs text-amber-600 dark:text-amber-400">
                        Scoring needs Chrome or Edge
                      </span>
                    )}
                  </div>
                </div>

                {/* record control */}
                {recording ? (
                  <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 p-5">
                    <MicButton recording onClick={stopLines} />
                    <Waveform level={recorder.level} className="w-full max-w-xs" />
                    <p className="line-clamp-2 text-center text-xs text-muted-foreground">
                      {spoken || "Listening…"}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col items-center gap-3 py-2">
                    {busy ? (
                      <div className="flex items-center gap-2 rounded-full border bg-muted/40 px-5 py-3 text-sm text-muted-foreground">
                        <Loader2 className="size-4 animate-spin text-primary" /> Scoring…
                      </div>
                    ) : (
                      <MicButton recording={false} onClick={recordLines} />
                    )}
                    <p className="text-center text-sm text-muted-foreground">
                      Say the lines out loud, then answer the three follow-ups below.
                    </p>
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
          </Reveal>

          {/* result */}
          {result && diff && (
            <Reveal>
              <Card className="rounded-xl border-primary/30">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                  <ScoreRing value={result.score} label="match" />
                  <div className="flex-1 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Here is what you said against the lines, with the words
                      you missed marked in red.
                    </p>
                    <p className="text-[15px] leading-8">
                      {selected.lines.split(/\s+/).map((w, i) => (
                        <span
                          key={i}
                          className={
                            diff.words[i] === "miss"
                              ? "text-rose-600 dark:text-rose-400"
                              : diff.words[i] === "soft"
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-emerald-600 dark:text-emerald-400"
                          }
                        >
                          {w}{" "}
                        </span>
                      ))}
                    </p>
                    {recorder.audioUrl && (
                      <audio controls src={recorder.audioUrl} className="h-8 w-full" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          )}

          {/* follow-ups */}
          <Reveal>
            <Card className="rounded-xl">
              <CardContent className="p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold">
                  Now answer three follow-up questions
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  A real listener would ask these next. Hear each one, then
                  record your own answer out loud.
                </p>
                <ol className="mt-4 space-y-3">
                  {selected.followUps.map((q, i) => (
                    <FollowUp key={i} q={q} onPlay={() => play(q)} />
                  ))}
                </ol>
              </CardContent>
            </Card>
          </Reveal>

          <p className="text-center text-sm text-muted-foreground">
            Looking for quieter, written practice?{" "}
            <Link href="/practice" className="text-primary underline underline-offset-2">
              Open the paragraph library
            </Link>
            .
          </p>
        </div>
      </div>

      {/* Next up */}
      <div className="mt-8">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Next up
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/practice"
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Mic className="size-4" />
            </span>
            <span className="flex-1">
              <span className="block font-medium">Try a quieter paragraph</span>
              <span className="text-xs text-muted-foreground">Listen, record, get a score</span>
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
              <span className="block font-medium">Talk it through with the AI</span>
              <span className="text-xs text-muted-foreground">Free conversation, out loud</span>
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function FollowUp({ q, onPlay }: { q: string; onPlay: () => void }) {
  const [recording, setRecording] = useState(false);
  const recorder = useRecorder();
  return (
    <li className="rounded-lg border bg-muted/30 p-3">
      <div className="flex items-start gap-3">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          Q
        </span>
        <div className="flex-1">
          <p className="text-sm">{q}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="press h-8" onClick={onPlay}>
              <Volume2 className="size-3.5" /> Hear it
            </Button>
            {!recording && (
              <Button
                size="sm"
                variant="ghost"
                className="press h-8"
                onClick={async () => {
                  stopSpeaking();
                  setRecording(true);
                  await recorder.start();
                }}
              >
                <Mic className="size-3.5" /> Record answer
              </Button>
            )}
            {recording && (
              <Button
                size="sm"
                variant="outline"
                className="press h-8"
                onClick={async () => {
                  await recorder.stop();
                  setRecording(false);
                }}
              >
                <Square className="size-3.5" fill="currentColor" /> Stop
              </Button>
            )}
          </div>
          {recorder.audioUrl && !recording && (
            <audio controls src={recorder.audioUrl} className="mt-2 h-7 w-full" />
          )}
        </div>
      </div>
    </li>
  );
}
