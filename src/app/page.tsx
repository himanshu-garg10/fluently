import Link from "next/link";
import {
  Mic,
  MessageCircle,
  Volume2,
  ArrowRight,
  Gauge,
  Pencil,
  Repeat,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { TECHNIQUES } from "@/lib/techniques";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/score-ring";
import { Ink, Reveal, Waveform } from "@/components/primitives";
import { JsonLd, siteJsonLd } from "@/components/json-ld";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <JsonLd
        data={siteJsonLd(
          process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluently.vercel.app",
        )}
      />

      {/* ── Hero: one moment, asymmetric ────────────────────── */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Reveal>
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              No exam · no level to clear
            </p>
          </Reveal>
          <Reveal delay={60}>
            <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Say it out loud.
              <br />
              Then say it <Ink className="font-semibold">better</Ink>.
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              Fluently is a quiet place to practice English with your voice.
              Listen to a model, record yourself, and hear exactly which
              words slipped. Nothing here is an exam.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <Link href="/practice">
                  <Mic className="size-4.5" /> Start practicing
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/ai-speak">
                  <MessageCircle className="size-4.5" /> Talk to the AI
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free. Your recordings never leave your device.
            </p>
          </Reveal>
        </div>

        {/* Product mock — the app, at a glance */}
        <Reveal delay={120} className="lg:pl-6">
          <div className="relative">
            <Card className="rounded-2xl border-primary/10 shadow-[0_24px_60px_-30px_oklch(0.4_0.15_35/0.35)]">
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Basic · The bus ride</Badge>
                  <ScoreRing value={82} size={64} label="match" />
                </div>
                <p className="mt-4 text-[15px] leading-7">
                  I walk to the bus stop in the cool morning air. The bus
                  comes at eight and I sit near the{" "}
                  <span className="rounded bg-rose-500/15 px-1 text-rose-600 dark:text-rose-400">
                    window
                  </span>
                  .
                </p>
                <div className="mt-5 rounded-xl bg-muted/50 p-4">
                  <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    You are speaking
                  </div>
                  <Waveform active />
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Gauge className="size-4 text-primary" />
                  132 words a minute · 2 fillers
                </div>
              </CardContent>
            </Card>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              A real practice screen, roughly. Yours will fill in as you go.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ── How it works: staggered, no numbers ─────────────── */}
      <section className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Three moves, that is the whole method.
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-3 sm:gap-y-0">
          {[
            {
              icon: Volume2,
              title: "Listen",
              text: "The app reads the paragraph in a natural voice. Press slow for 0.5×, or replay a single line when you lose the thread.",
              offset: "sm:pt-0",
            },
            {
              icon: Mic,
              title: "Speak",
              text: "Hit the big record button and say it like you mean it. A live waveform shows you are heard. Record a memo to replay yourself.",
              offset: "sm:pt-10",
            },
            {
              icon: Repeat,
              title: "Score",
              text: "We compare your words to the target in order and mark them green, yellow or red. Retry the one line that got away.",
              offset: "sm:pt-20",
            },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 90} className={s.offset}>
              <div className="flex flex-col gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <s.icon className="size-5" />
                </span>
                <h3 className="font-display text-xl font-semibold">
                  <Ink>{s.title}</Ink>
                </h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {s.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Levels as editorial rows ────────────────────────── */}
      <section className="mt-20 sm:mt-28">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Three rungs, not a gauntlet
            </h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              You pick where to practice today. Nothing is locked, nothing
              expires, nothing is graded on you.
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/practice">
              Open the library <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>

        <div className="divide-y divide-border border-y">
          {LEVELS.map((l, i) => (
            <Reveal key={l.id} delay={i * 60}>
              <Link
                href="/practice"
                className="group flex flex-col gap-2 py-6 transition-colors sm:flex-row sm:items-center sm:gap-8"
              >
                <div className="sm:w-52 sm:shrink-0">
                  <span className="font-display text-2xl font-semibold">
                    {l.name}
                  </span>
                  <p className="text-sm text-muted-foreground">{l.tagline}</p>
                </div>
                <p className="flex-1 text-[15px] leading-relaxed text-muted-foreground group-hover:text-foreground">
                  {l.description}
                </p>
                <ArrowRight className="hidden size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary sm:block" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Techniques: two sizes, not a grid of equals ────── */}
      <section className="mt-20 sm:mt-28">
        <Reveal className="mb-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            The actor's toolkit
          </h2>
          <p className="mt-2 max-w-lg text-muted-foreground">
            Hand-on-mouth speaking, shadowing, twisters, exaggerated delivery.
            Each comes with an animated demo and a voice you can listen to,
            then copy out loud.
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <Link
              href="/techniques"
              className="flex h-full flex-col justify-between rounded-2xl border bg-card p-6 transition-colors hover:bg-accent/40"
            >
              <div>
                <Badge variant="secondary">Most useful first</Badge>
                <h3 className="mt-3 font-display text-2xl font-semibold">
                  Guided drills, one at a time
                </h3>
                <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                  A breathing timer to settle your voice, a step-by-step drill
                  for the hand-on-mouth trick, and tongue twisters in easy,
                  medium and hard tiers.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                <Pencil className="size-4" /> See all {TECHNIQUES.length}
                techniques <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </Reveal>

          <div className="grid gap-4">
            {TECHNIQUES.slice(0, 2).map((t, i) => (
              <Reveal key={t.id} delay={i * 80}>
                <Link
                  href="/techniques"
                  className="block rounded-xl border bg-card p-4 transition-colors hover:bg-accent/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-medium">{t.title}</h3>
                    <Badge variant="outline">{t.level}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{t.short}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Real-life scenarios + quiet progress ────────────── */}
      <section className="mt-20 grid gap-4 sm:mt-28 sm:grid-cols-2">
        <Reveal>
          <Link
            href="/scenarios"
            className="flex h-full flex-col justify-between rounded-2xl border bg-card p-6 transition-colors hover:bg-accent/40"
          >
            <h3 className="font-display text-2xl font-semibold">
              Situations you will actually face
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              The job interview, ordering food, the call to the hospital, the
              argument at the market. Eight short scenes, each with three
              follow-up questions you answer out loud.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Practice the situations <ArrowRight className="size-3.5" />
            </span>
          </Link>
        </Reveal>
        <Reveal delay={80}>
          <Link
            href="/progress"
            className="flex h-full flex-col justify-between rounded-2xl border bg-card p-6 transition-colors hover:bg-accent/40"
          >
            <h3 className="font-display text-2xl font-semibold">
              A quiet record of the work
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              Days you showed up, your current streak, average per level, and
              the five words you miss most. No points, no streak-shame, no
              badges. Just where you stand.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              See your progress <ArrowRight className="size-3.5" />
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ── The one-line promise ───────────────────────────── */}
      <section className="mt-20 sm:mt-28">
        <Reveal>
          <div className="rounded-2xl border bg-muted/40 p-8 text-center sm:p-10">
            <h2 className="mx-auto max-w-xl font-display text-2xl font-semibold leading-snug sm:text-3xl">
              Free to use. Nothing you record is sent anywhere.{" "}
              <span className="text-muted-foreground">
                Add an optional key later for the AI conversation.
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
              Everything about your practice lives in your browser, on this
              device. Walk away and it is still here when you come back.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
