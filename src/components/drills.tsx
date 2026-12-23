"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, ArrowRight, Volume2 } from "lucide-react";
import { speak, stopSpeaking } from "@/lib/web-speech";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/* ═══════════════════════════════════════════════════════════
   Breathing timer — a guided 4-in · 1-hold · 6-out ring that
   runs five rounds. The only "drill" that needs no mic at all.
═══════════════════════════════════════════════════════════ */

const PHASES = [
  { label: "Breathe in", seconds: 4 },
  { label: "Hold, softly", seconds: 1 },
  { label: "Let it out", seconds: 6 },
];
const ROUNDS = 5;
const CYCLE = PHASES.reduce((a, p) => a + p.seconds, 0) * 1000;

export function BreathingTimer() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;
    const id = setInterval(
      () => setElapsed(performance.now() - startRef.current),
      50,
    );
    return () => clearInterval(id);
  }, [running]);

  const cyclePos = ((elapsed / 1000) % CYCLE) / 1000;
  const round = Math.min(Math.floor(elapsed / CYCLE) + 1, ROUNDS);
  const done = elapsed >= CYCLE * ROUNDS;

  // which phase are we in, and how far through it?
  let t = ((elapsed / 1000) % CYCLE) / 1000;
  let phase = PHASES[0];
  let frac = 0;
  for (const p of PHASES) {
    const f = p.seconds * 1000 / CYCLE;
    if (t < f) {
      phase = p;
      frac = t / f;
      break;
    }
    t -= f;
  }

  const size = 180;
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold">Guided breathing, five rounds</h4>
        <span className="text-xs text-muted-foreground">
          {done ? "done" : `round ${round} of ${ROUNDS}`}
        </span>
      </div>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              strokeWidth="7"
              className="stroke-muted fill-none"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              strokeWidth="7"
              fill="none"
              stroke="currentColor"
              className={cn(
                "text-primary transition-[stroke-dashoffset] duration-100 ease-linear",
                done && "text-emerald-500",
              )}
              strokeDasharray={c}
              strokeDashoffset={done ? 0 : c - frac * c}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-semibold">
              {done ? "Well done" : running ? phase.label : "Ready"}
            </span>
            {!done && running && (
              <span className="text-sm text-muted-foreground">
                {Math.ceil(Math.max(0, phase.seconds * (1 - frac)))}s
              </span>
            )}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto">
          <Button
            className="press w-full sm:w-40"
            onClick={() => {
              if (done) {
                setElapsed(0);
                setRunning(true);
              } else {
                setRunning((r) => !r);
              }
            }}
          >
            {done ? (
              <>
                <RotateCcw className="size-4" /> Again
              </>
            ) : running ? (
              <>
                <Pause className="size-4" /> Pause
              </>
            ) : (
              <>
                <Play className="size-4" /> Start
              </>
            )}
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            In through the nose, counting to four. Hold one beat. Out through
            a soft, open mouth, counting to six. One hand on your belly to
            feel it rise.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Pen / hand-in-front-of-mouth drill — an illustrated,
   step-by-step "video" built from an SVG that moves between
   four positions. Illustration, not video, as the spec asks.
═══════════════════════════════════════════════════════════ */

const PEN_STEPS = [
  {
    short: "Sit tall, shoulders loose",
    detail: "Sit or stand with your back straight and your shoulders down. Say nothing yet. Just breathe once.",
  },
  {
    short: "Bring your hand up",
    detail: "Lift your palm to your mouth, palm in, fingers together. You should start to hear your own voice go muffled.",
  },
  {
    short: "Speak covered, slow",
    detail: "Keep the hand over your mouth and say the line below. Slower than feels natural. Feel your lips shape each vowel.",
  },
  {
    short: "Let go and say it clean",
    detail: "Remove your hand and say the same line normally. The difference is the point. It is immediate, and it is yours.",
  },
];
const PEN_LINE = "The quiet room was full of soft sounds, the rain against the window, the clock against the wall.";

export function PenDrill({
  onDemo,
  isPlaying,
}: {
  onDemo: (text: string) => void;
  isPlaying: boolean;
}) {
  const [step, setStep] = useState(0);
  const s = step;
  const handY = [58, 30, 30, 58][s]; // away, up, up, away
  const handOpen = s === 1;

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold">Drill it step by step</h4>
        <span className="text-xs text-muted-foreground">
          step {s + 1} of {PEN_STEPS.length}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <svg
          viewBox="0 0 200 130"
          className="mx-auto w-full max-w-[220px] rounded-lg bg-muted/40"
          aria-label="Illustration of the hand-in-front-of-mouth position"
        >
          {/* head */}
          <circle cx="70" cy="52" r="26" className="fill-foreground/15" />
          <path
            d="M62 58 q 8 8 16 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="stroke-foreground/50"
          />
          <circle cx="62" cy="46" r="2.5" className="fill-foreground/60" />
          <circle cx="78" cy="46" r="2.5" className="fill-foreground/60" />
          {/* hand: palm covering / open */}
          <g
            style={{
              transform: `translateY(${handY - 30}px)`,
              transition: "transform .6s cubic-bezier(.22,1,.36,1)",
            }}
          >
            <path
              d={
                handOpen
                  ? "M96 62 q 4 -16 20 -12 q 14 4 10 18 q -3 12 -18 12 q -16 0 -12 -18"
                  : "M92 60 q 6 -14 22 -10 q 14 4 10 18 q -3 12 -18 10 q -16 -2 -14 -18"
              }
              className="fill-amber-500/80 stroke-amber-600"
              strokeWidth="2"
            />
          </g>
          {/* muffled speech marks when covered */}
          {(s === 2 || s === 3) && (
            <g>
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx={150 + i * 14}
                  cy={44}
                  r={4 - i}
                  className="fill-primary"
                  style={{
                    animation: `drift ${3 + i * 0.5}s ease-in-out ${i * 0.3}s infinite`,
                    opacity: s === 3 ? 0.9 : 0.5,
                  }}
                />
              ))}
              <style>{`@keyframes drift { 0% { opacity:0; transform: translateX(0) } 30% { opacity:1 } 100% { opacity:0; transform: translateX(20px) } }`}</style>
            </g>
          )}
        </svg>

        <div className="flex flex-col gap-3">
          <div>
            <p className="font-display text-lg font-semibold">{PEN_STEPS[s].short}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {PEN_STEPS[s].detail}
            </p>
          </div>

          {s === 2 && (
            <div className="rounded-lg border bg-muted/40 p-3">
              <p className="text-sm">{PEN_LINE}</p>
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant={isPlaying ? "default" : "secondary"}
                  className="press h-8"
                  onClick={() => onDemo(PEN_LINE)}
                >
                  {isPlaying ? (
                    <Pause className="size-3.5" />
                  ) : (
                    <Volume2 className="size-3.5" />
                  )}
                  Hear the line
                </Button>
              </div>
            </div>
          )}

          <div className="mt-auto flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setStep((i) => Math.max(0, i - 1))}
              disabled={s === 0}
            >
              Back
            </Button>
            <Button
              size="sm"
              className="press flex-1"
              onClick={() => setStep((i) => Math.min(PEN_STEPS.length - 1, i + 1))}
              disabled={s === PEN_STEPS.length - 1}
            >
              {s === PEN_STEPS.length - 1 ? "Finished" : "Next step"}
              <ArrowRight className="ml-1 size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Tongue-twister set, in three difficulty tiers. Each line
   plays out loud so you can shadow it.
═══════════════════════════════════════════════════════════ */

const TWISTERS = [
  {
    tier: "Easy",
    lines: [
      "Red lorry, yellow lorry, blue lorry.",
      "She sells seashells by the seashore.",
      "A very big bear ate a berry.",
    ],
  },
  {
    tier: "Medium",
    lines: [
      "Unique New York, yellow Yukon.",
      "Fleece and green sheep.",
      "Peter Piper picked a peck of pickled peppers.",
    ],
  },
  {
    tier: "Hard",
    lines: [
      "How can a clam cram in a clean cream can?",
      "The sixth sick sheikh's sixth sheep is sick.",
      "I saw a red bird sitting in a red barn.",
    ],
  },
];

export function TwisterSet() {
  const { settings } = useAppStore();
  const [active, setActive] = useState<string | null>(null);

  function play(line: string) {
    const id = `tw-${line.slice(0, 12)}`;
    stopSpeaking();
    setActive(id);
    speak(line, {
      voice: settings.voice,
      accent: settings.accent,
      rate: 0.85,
      onEnd: () => setActive(null),
    });
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold">Three tiers, start slow</h4>
        <span className="text-xs text-muted-foreground">
          say each line 3 times
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {TWISTERS.map((t) => (
          <div
            key={t.tier}
            className={cn(
              "rounded-lg border p-3",
              t.tier === "Easy" && "border-emerald-500/30 bg-emerald-500/5",
              t.tier === "Medium" && "border-amber-500/30 bg-amber-500/5",
              t.tier === "Hard" && "border-rose-500/30 bg-rose-500/5",
            )}
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.tier}
            </p>
            <ul className="space-y-2.5">
              {t.lines.map((line) => {
                const id = `tw-${line.slice(0, 12)}`;
                return (
                  <li key={line} className="text-sm">
                    <button
                      onClick={() => play(line)}
                      className="press group flex w-full items-start gap-2 rounded p-1 text-left transition-colors hover:bg-muted"
                    >
                      <Volume2
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          active === id ? "text-primary" : "text-muted-foreground group-hover:text-primary",
                        )}
                      />
                      <span className="leading-snug">{line}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Speed is a reward, not a goal. A line stays on its current tier until
        it is clean three times in a row.
      </p>
    </div>
  );
}
