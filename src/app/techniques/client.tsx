"use client";

import { useState } from "react";
import {
  Dumbbell,
  Play,
  Pause,
  Lightbulb,
  Volume2,
  ListOrdered,
  CheckCircle2,
} from "lucide-react";
import { TECHNIQUES, getTechnique } from "@/lib/techniques";
import { speak, stopSpeaking, ttsSupported } from "@/lib/web-speech";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TechniqueAnimation } from "@/components/technique-animation";
import {
  BreathingTimer,
  PenDrill,
  TwisterSet,
} from "@/components/drills";
import { Ink, Reveal } from "@/components/primitives";

type StepItem =
  | { kind: "tip"; text: string }
  | { kind: "demo"; text: string }
  | { kind: "step"; index: number; text: string }
  | { kind: "bullet"; text: string };

function parseSteps(raw: string[]): StepItem[] {
  const items: StepItem[] = [];
  let stepIndex = 0;
  for (const line of raw) {
    if (line.startsWith("tip:"))
      items.push({ kind: "tip", text: line.slice(4).trim() });
    else if (line.startsWith("demo:"))
      items.push({ kind: "demo", text: line.slice(5).trim() });
    else if (line.startsWith("steps:")) {
      stepIndex = 1;
      items.push({ kind: "step", index: stepIndex++, text: line.slice(6).trim() });
    } else {
      const last = items[items.length - 1];
      if (last && last.kind === "step")
        items.push({ kind: "step", index: stepIndex++, text: line });
      else items.push({ kind: "bullet", text: line });
    }
  }
  return items;
}

const LEVEL_FILTERS = ["All", "Starter", "Intermediate", "Advanced"] as const;

export function TechniquesClient() {
  const [filter, setFilter] = useState<(typeof LEVEL_FILTERS)[number]>("All");
  const shown = TECHNIQUES.filter(
    (t) => filter === "All" || t.level === filter,
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <Reveal>
        <div className="mb-7">
          <h1 className="flex items-center gap-2.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            <Dumbbell className="size-7 text-primary" />
            The <Ink>technique</Ink> library
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The same exercises actors and voice coaches use. Every technique
            below has a step-by-step drill and an audio example you can listen
            to, then copy out loud.
          </p>
        </div>
      </Reveal>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {LEVEL_FILTERS.map((f) => (
          <Button
            key={f}
            variant={filter === f ? "secondary" : "ghost"}
            size="sm"
            className="press"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
        {!ttsSupported() && (
          <span className="ml-auto text-xs text-amber-600 dark:text-amber-400">
            Audio demos are unavailable in this browser — try Chrome or Edge.
          </span>
        )}
      </div>

      <Tabs defaultValue={shown[0]?.id ?? "breathing"}>
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <TabsList className="flex h-auto flex-col items-stretch gap-1.5 lg:w-[240px]">
            {shown.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="justify-start gap-3 rounded-lg data-[state=active]:bg-accent"
              >
                <span className="flex-1 text-left">
                  <span className="block text-sm font-medium">{t.title}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {t.level} · {t.focus}
                  </span>
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="min-w-0">
            {shown.map((t) => (
              <TabsContent key={t.id} value={t.id} className="space-y-4">
                <TechniqueCard id={t.id} />
              </TabsContent>
            ))}
          </div>
        </div>
      </Tabs>
    </div>
  );
}

function TechniqueCard({ id }: { id: string }) {
  const t = getTechnique(id)!;
  const { settings } = useAppStore();
  const [playing, setPlaying] = useState<string | null>(null);
  const items = parseSteps(t.steps);

  function play(demoId: string, text: string) {
    stopSpeaking();
    if (playing === demoId) {
      setPlaying(null);
      return;
    }
    setPlaying(demoId);
    const ok = speak(text, {
      voice: settings.voice,
      accent: settings.accent,
      rate: 0.9,
      onEnd: () => setPlaying(null),
    });
    if (!ok) setPlaying(null);
  }

  const demos = items.filter((i) => i.kind === "demo") as {
    kind: "demo";
    text: string;
  }[];
  const penLine =
    demos.find((d) => d.text.toLowerCase().includes("quiet room"))?.text ??
    demos[0]?.text ??
    "Say this line slowly, out loud.";

  return (
    <Reveal>
      <Card className="space-y-5 rounded-2xl">
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {t.title}
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {t.detail}
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">{t.level}</Badge>
              <Badge variant="secondary" className="capitalize">
                {t.focus}
              </Badge>
            </div>
          </div>

          {/* Guided drill (breathing ring / pen steps / twister tiers) */}
          {t.id === "breathing" && <BreathingTimer />}
          {t.id === "hand-mouth" && (
            <PenDrill onDemo={(text) => play(`pen-line`, text)} isPlaying={playing === "pen-line"} />
          )}
          {t.id === "tongue-twisters" && <TwisterSet />}

          {/* Animated demo (kept for techniques that don't have a custom drill) */}
          {t.id !== "breathing" && t.id !== "hand-mouth" && t.id !== "tongue-twisters" && (
            <TechniqueAnimation focus={t.focus} className="w-full max-w-[420px]" />
          )}

          {/* Steps */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <ListOrdered className="size-4 text-primary" /> How to do it
            </h3>
            <ol className="space-y-3">
              {items.map((item, i) => {
                const demoId = `${t.id}-demo-${i}`;
                const isPlaying = playing === demoId;
                switch (item.kind) {
                  case "tip":
                    return (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm"
                      >
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        <span>{item.text}</span>
                      </li>
                    );
                  case "demo":
                    return (
                      <li key={i}>
                        <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                          <Button
                            size="icon"
                            variant={isPlaying ? "default" : "secondary"}
                            className="press size-9 shrink-0"
                            onClick={() => play(demoId, item.text)}
                            aria-label={isPlaying ? "Stop demo" : "Play demo"}
                          >
                            {isPlaying ? (
                              <Pause className="size-4" />
                            ) : (
                              <Play className="size-4" />
                            )}
                          </Button>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                              Listen, then repeat out loud
                            </p>
                            <p className="text-sm">{item.text}</p>
                          </div>
                        </div>
                      </li>
                    );
                  case "step":
                    return (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {item.index}
                        </span>
                        <span className="pt-0.5">{item.text}</span>
                      </li>
                    );
                  case "bullet":
                    return (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        <span>{item.text}</span>
                      </li>
                    );
                }
              })}
            </ol>
          </div>

          {/* Play all demos in sequence */}
          {demos.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              className="press"
              onClick={() => {
                let i = 0;
                const playNext = () => {
                  if (i >= demos.length) return;
                  speak(demos[i].text, {
                    voice: settings.voice,
                    accent: settings.accent,
                    rate: 0.9,
                    onEnd: () => {
                      i++;
                      if (i < demos.length) setTimeout(playNext, 400);
                    },
                  });
                };
                stopSpeaking();
                playNext();
              }}
            >
              <Volume2 className="size-4" />
              Play all examples
            </Button>
          )}
        </CardContent>
      </Card>
    </Reveal>
  );
}
