import Link from "next/link";
import { Mic, MessageCircle, ArrowRight, Dumbbell, Theater, BarChart3, Ear } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Ink, Reveal } from "@/components/primitives";
import { JsonLd, siteJsonLd } from "@/components/json-ld";

export default function Home() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <JsonLd data={siteJsonLd(process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluently.vercel.app")} />

      {/* ── The one moment: what this is, and what to click ───── */}
      <Reveal>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
          No exam · no account
        </p>
        <h1 className="mt-4 font-display text-[2.75rem] font-bold leading-[1.03] tracking-tight sm:text-6xl">
          Practice English <Ink>out loud</Ink>.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
          Listen to a short paragraph, say it back, and see exactly which words
          you got right and which slipped. It all happens in your browser.
        </p>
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
          Free. Your recordings never leave this device.
        </p>
      </Reveal>

      {/* ── Where to begin: five clear doors, asymmetric ───────── */}
      <section className="mt-16 sm:mt-20">
        <Reveal>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Where to begin
          </h2>
        </Reveal>

        <div className="mt-6">
          {/* The featured door — the core loop */}
          <Reveal>
            <Link
              href="/practice"
              className="group flex flex-col gap-3 rounded-2xl border bg-card p-5 transition-colors hover:bg-accent/40 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Ear className="size-5" />
              </span>
              <div className="flex-1">
                <h3 className="font-display text-lg font-semibold">Listen, say it back, get a score</h3>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  The whole method, in one loop. Pick Basic, Good or Hard, record yourself,
                  and see your words turn green, yellow or red.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                Start here <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>

          {/* The other four, compact rows with their own line each */}
          <div className="mt-3 divide-y divide-border border-y">
            {[
              { href: "/ai-speak", icon: MessageCircle, title: "Talk to the AI", line: "A conversation partner that listens and replies out loud, correcting just one thing at a time." },
              { href: "/techniques", icon: Dumbbell, title: "Do the drills", line: "Actor-style exercises — breathing, shadowing, twisters — each with a demo you can hear." },
              { href: "/scenarios", icon: Theater, title: "Run a real scene", line: "The job interview, the hospital call, the market. Say the lines, then answer what a listener would ask." },
              { href: "/progress", icon: BarChart3, title: "See where you stand", line: "Days you showed up, your streak, and the five words you miss most. No points, no badges." },
            ].map((d, i) => (
              <Reveal key={d.href} delay={i * 60}>
                <Link
                  href={d.href}
                  className="group flex items-center gap-4 py-4"
                >
                  <d.icon className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  <div className="flex-1">
                    <span className="font-medium">{d.title}</span>
                    <span className="ml-2 hidden text-sm text-muted-foreground sm:inline">
                      {d.line}
                    </span>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
