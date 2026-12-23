import Link from "next/link";
import {
  Mic,
  MessageCircle,
  Dumbbell,
  Play,
  Volume2,
  ListChecks,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { TECHNIQUES } from "@/lib/techniques";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JsonLd, siteJsonLd } from "@/components/json-ld";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={siteJsonLd(
          process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluently.vercel.app",
        )}
      />
      {/* Hero */}
      <section className="py-8 text-center">
        <Badge variant="secondary" className="mb-4 gap-1.5 px-3 py-1">
          <Sparkles className="size-3.5" />
          No levels to clear · just three rungs of difficulty
        </Badge>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Speak English out loud,{" "}
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            one paragraph at a time
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Pick a paragraph in Basic, Good or Hard. Listen to the model,
          record yourself, and see how close you got. Practice actor-style
          techniques and talk with an AI that listens, replies and encourages
          you — no exams, no gates.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/practice">
              <Mic className="size-4" /> Start practicing
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/ai-speak">
              <MessageCircle className="size-4" /> Talk to the AI
            </Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Volume2,
            title: "1 · Listen",
            text: "The app reads the paragraph out in a natural voice, at any speed you choose. Slow, then normal.",
          },
          {
            icon: Mic,
            title: "2 · Speak",
            text: "Hit record and say it out loud — the same way actors do. You can even record a voice memo and listen back.",
          },
          {
            icon: ListChecks,
            title: "3 · Score & retry",
            text: "We transcribe your speech and score how closely it matches. Retry the same paragraph until it feels effortless.",
          },
        ].map((s) => (
          <Card key={s.title} className="gap-0 rounded-xl">
            <CardContent className="flex flex-col gap-2 p-5">
              <s.icon className="size-5 text-primary" />
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Levels */}
      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Three rungs, not a gauntlet
            </h2>
            <p className="text-muted-foreground">
              You choose where to practice. Nothing is locked, nothing expires.
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/practice">
              Open library <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {LEVELS.map((l, i) => (
            <Card key={l.id} className="rounded-xl">
              <CardContent className={`bg-gradient-to-br p-5 ${l.accent}`}>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Badge variant="outline">{l.name}</Badge>
                </div>
                <h3 className="mt-3 font-semibold">{l.tagline}</h3>
                <p className="mt-1 text-sm opacity-90">{l.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Techniques preview */}
      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Actor-style technique library
            </h2>
            <p className="text-muted-foreground">
              Every technique ships with an audio demonstration — the app speaks
              each example so you can hear it, not just read it.
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/techniques">
              See all {TECHNIQUES.length} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {TECHNIQUES.slice(0, 4).map((t) => (
            <Link
              key={t.id}
              href="/techniques"
              className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">{t.title}</h3>
                <Badge variant="outline" className="shrink-0">
                  {t.level}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.short}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-primary">
                <Play className="size-3" /> Audio demo included
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* AI section */}
      <section className="mt-14">
        <Card className="overflow-hidden rounded-2xl">
          <div className="grid md:grid-cols-2">
            <CardContent className="p-6 md:p-8">
              <Badge variant="secondary" className="mb-3">
                <MessageCircle className="mr-1 size-3" /> AI conversation
              </Badge>
              <h2 className="text-2xl font-semibold tracking-tight">
                Practice a real conversation
              </h2>
              <p className="mt-2 text-muted-foreground">
                Pick a topic and a level — the AI answers in plain language and
                gently corrects you. Speak your replies with your microphone;
                the AI reads its answers back so you can listen and shadow.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex gap-2">
                  <Dumbbell className="mt-0.5 size-4 shrink-0 text-primary" />
                  One correction per reply, never a lecture
                </li>
                <li className="flex gap-2">
                  <Volume2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  Every reply spoken out loud for shadowing
                </li>
                <li className="flex gap-2">
                  <Mic className="mt-0.5 size-4 shrink-0 text-primary" />
                  Reply by voice (browser transcription) or by typing
                </li>
              </ul>
              <Button className="mt-5" asChild>
                <Link href="/ai-speak">
                  Start a conversation <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
            <div className="hidden items-center justify-center bg-accent/40 p-8 md:flex">
              <div className="w-full max-w-sm space-y-2 rounded-xl border bg-card p-4 text-sm">
                <div className="rounded-lg bg-primary/10 px-3 py-2 text-primary-foreground">
                  <span className="font-medium text-primary">Fluen:</span>{" "}
                  Nice, you made it here! What would you like to talk about —
                  your day, a movie, or something at work?
                </div>
                <div className="ml-6 rounded-lg bg-secondary px-3 py-2">
                  I had a good day. I practised speaking and walked in the
                  park.
                </div>
                <div className="rounded-lg bg-primary/10 px-3 py-2 text-primary-foreground">
                  <span className="font-medium text-primary">Fluen:</span>{" "}
                  That sounds lovely. (gentle fix: “practised” → “practiced”)
                  What kind of walking did you do — a long walk or a short
                  one?
                </div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Free & private */}
      <section className="mt-14 rounded-2xl border bg-muted/40 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Free, and your recordings never leave your device. Optional: add an
          API key in Settings to unlock AI conversation and smarter feedback —
          it is stored only in your browser.
        </p>
      </section>
    </div>
  );
}
