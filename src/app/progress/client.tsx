"use client";

import Link from "next/link";
import {
  Flame,
  CalendarDays,
  Timer,
  Target,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { PARAGRAPHS } from "@/lib/paragraphs";
import { SCENARIOS } from "@/lib/scenarios";
import { useAppStore, type PracticeRecord } from "@/lib/store";
import { cn, formatSeconds } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Ink, Reveal, ScoreTrend } from "@/components/primitives";

/* Map a stored record id back to its level. Scenarios store as "scenario-<id>". */
const ID_TO_LEVEL: Record<string, "basic" | "good" | "hard"> = (() => {
  const map: Record<string, "basic" | "good" | "hard"> = {};
  for (const p of PARAGRAPHS) map[p.id] = p.level;
  for (const s of SCENARIOS) map[`scenario-${s.id}`] = s.level;
  return map;
})();

function dayKey(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function ProgressClient() {
  const { records, chatLog, totalSeconds, missedWords } = useAppStore();

  const allRecords = Object.values(records).flat();
  const hasData = allRecords.length > 0 || chatLog.length > 0;

  const totalMinutes = Math.round(totalSeconds / 60);

  // days practiced (any activity), as unique day-keys
  const daySet = new Set<number>();
  for (const r of allRecords) daySet.add(dayKey(r.date));
  for (const c of chatLog) daySet.add(dayKey(c.date));
  const daysPracticed = daySet.size;

  // current streak: consecutive days back from today
  const streak = computeStreak(daySet);

  // per-level averages (most recent attempt counts once per paragraph)
  const byLevel = levelAverages(records);

  // 5 most-missed words
  const topMissed = Object.entries(missedWords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // overall recent trend (last 8 attempts across everything, oldest first)
  const recent = allRecords
    .slice()
    .sort((a, b) => a.date - b.date)
    .slice(-8)
    .map((r) => r.score);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24 sm:py-10 sm:pb-10">
      <Reveal>
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            A quiet <Ink>record</Ink>
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            No points, no gates, no badges. This is just where you stand today,
            and it lives only on this device.
          </p>
        </div>
      </Reveal>

      {!hasData ? (
        <Reveal>
          <Card className="rounded-2xl">
            <CardContent className="p-8 text-center">
              <p className="font-display text-xl font-semibold">
                Nothing here yet
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                When you record a paragraph or talk with the AI, your quiet
                record starts to fill in. There is no pressure to start today.
              </p>
              <Link
                href="/practice"
                className="press mt-5 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Start practicing <ArrowRight className="size-4" />
              </Link>
            </CardContent>
          </Card>
        </Reveal>
      ) : (
        <div className="space-y-6">
          {/* headline numbers — deliberately uneven, not a grid of equals */}
          <Reveal>
            <div className="grid gap-4 sm:grid-cols-3">
              <BigStat
                icon={Flame}
                value={String(streak)}
                label={streak === 1 ? "day in a row" : "days in a row"}
                note="Your current streak. A break is fine; the next day starts a new one."
                className="sm:col-span-2"
              />
              <BigStat
                icon={CalendarDays}
                value={String(daysPracticed)}
                label="days practiced"
                note="Every day you recorded or chatted, counted once."
              />
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-3">
            <BigStat
              icon={Timer}
              value={`${totalMinutes}`}
              label="minutes in total"
              note={formatSeconds(totalSeconds) + " on the clock"}
            />
            <BigStat
              icon={Target}
              value={String(allRecords.length)}
              label="recordings"
              note="Every paragraph or scenario you have spoken aloud."
            />
            <BigStat
              icon={TrendingUp}
              value={String(chatLog.length)}
              label="AI conversations"
              note="Times you sat down and talked it through."
            />
          </div>

          {/* per-level averages */}
          <Reveal>
            <Card className="rounded-2xl">
              <CardContent className="p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold">
                  Where each level sits for you
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The average of your attempts on each rung. Empty means you
                  have not tried that level yet.
                </p>
                <div className="mt-5 space-y-4">
                  {LEVELS.map((l) => {
                    const avg = byLevel[l.id];
                    const count = avg ? avg.count : 0;
                    return (
                      <div key={l.id} className="flex items-center gap-4">
                        <span className="w-16 shrink-0 text-sm font-medium">
                          {l.name}
                        </span>
                        <div className="flex-1">
                          <Progress
                            value={avg?.value ?? 0}
                            indicatorClassName="bg-primary"
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right text-xs text-muted-foreground">
                          {avg ? `${avg.value}% · ${count}` : "not yet"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </Reveal>

          {/* most missed words */}
          <Reveal>
            <Card className="rounded-2xl">
              <CardContent className="p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold">
                  Words that keep slipping
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The ones you have missed most, across your recent attempts.
                  A short list to shadow a few times.
                </p>
                {topMissed.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {topMissed.map(([word, n]) => (
                      <span
                        key={word}
                        className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-sm"
                      >
                        <span className="font-medium">{word}</span>
                        <span className="text-xs text-muted-foreground">
                          ×{n}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Once you record a few pieces, the words that resist you
                    will collect here.
                  </p>
                )}
              </CardContent>
            </Card>
          </Reveal>

          {/* overall trend */}
          {recent.length >= 2 && (
            <Reveal>
              <Card className="rounded-2xl">
                <CardContent className="p-5 sm:p-6">
                  <h2 className="font-display text-lg font-semibold">
                    The shape of your last {recent.length} attempts
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Older to newer. Wobbles are normal; the line is for you,
                    not to be judged.
                  </p>
                  <ScoreTrend scores={recent} width={420} height={72} />
                </CardContent>
              </Card>
            </Reveal>
          )}

          <div className="text-center text-sm text-muted-foreground">
            Keep going, one paragraph at a time.{" "}
            <Link
              href="/practice"
              className="text-primary underline underline-offset-2"
            >
              Back to practice
            </Link>
            .
          </div>
        </div>
      )}
    </div>
  );
}

function BigStat({
  icon: Icon,
  value,
  label,
  note,
  className,
}: {
  icon: typeof Flame;
  value: string;
  label: string;
  note: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Icon className="size-5 text-primary" />
      </div>
      <div className="mt-3 font-display text-4xl font-semibold">{value}</div>
      <div className="mt-1 text-sm font-medium text-foreground">{label}</div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {note}
      </p>
    </div>
  );
}

/** Consecutive-day streak ending today or yesterday. */
function computeStreak(days: Set<number>): number {
  if (days.size === 0) return 0;
  const day = 86400000;
  const today = dayKey(Date.now());
  const daysArr = [...days];
  let i = daysArr.indexOf(today);
  // if today is not in the set, the streak can still be alive via yesterday
  if (i === -1) i = daysArr.indexOf(today - day);
  if (i === -1) return 0;
  let streak = 1;
  let cursor = daysArr[i] - day;
  const set = new Set(daysArr);
  while (set.has(cursor)) {
    streak++;
    cursor -= day;
  }
  return streak;
}

/** Per-level average + count of attempts. */
function levelAverages(
  records: Record<string, PracticeRecord[]>,
): Record<string, { value: number; count: number } | null> {
  const acc: Record<string, { sum: number; count: number }> = {};
  for (const [id, list] of Object.entries(records)) {
    const lvl = ID_TO_LEVEL[id];
    if (!lvl || !list?.length) continue;
    const cur = (acc[lvl] ??= { sum: 0, count: 0 });
    cur.sum += list.reduce((a, r) => a + r.score, 0);
    cur.count += list.length;
  }
  return {
    basic: acc.basic
      ? { value: Math.round(acc.basic.sum / acc.basic.count), count: acc.basic.count }
      : null,
    good: acc.good
      ? { value: Math.round(acc.good.sum / acc.good.count), count: acc.good.count }
      : null,
    hard: acc.hard
      ? { value: Math.round(acc.hard.sum / acc.hard.count), count: acc.hard.count }
      : null,
  };
}
