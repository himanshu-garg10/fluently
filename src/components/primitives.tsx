"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/* ───────────────────────────────────────────────────────────
   BrandMark — the logo. An ink-clay "stamp" with three little
   sound bars (the app's one job: speak), set next to the word
   in Fraunces, all resting on the recurring ink underline.
──────────────────────────────────────────────────────────── */
export function BrandMark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Fluently home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm ring-1 ring-inset ring-primary/20">
        {/* three sound bars */}
        <svg width="20" height="18" viewBox="0 0 20 18" fill="none" aria-hidden>
          <rect x="1" y="5" width="3" height="8" rx="1.5" className="fill-primary-foreground" />
          <rect x="8" y="2" width="3" height="14" rx="1.5" className="fill-primary-foreground" />
          <rect x="15" y="6" width="3" height="6" rx="1.5" className="fill-primary-foreground" opacity="0.7" />
        </svg>
      </span>
      <span className="ink-underline font-display text-xl font-semibold tracking-tight">
        Fluently
      </span>
    </Link>
  );
}

/* ───────────────────────────────────────────────────────────
   Ink — the recurring motif. A hand-set wobbly underline under
   any word or short phrase. Use on key terms, section titles,
   hero lines. One place it lives = the ink-underline CSS.
──────────────────────────────────────────────────────────── */
export function Ink({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("ink-underline", className)}>{children}</span>;
}

/* ───────────────────────────────────────────────────────────
   Reveal — scroll reveal. Fades + rises content as it enters
   the viewport, once. Respects reduced-motion (CSS handles it).
──────────────────────────────────────────────────────────── */
export function Reveal({
  children,
  className,
  as: Tag = "div",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "li" | "span" | "article";
  delay?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true);
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <Tag
      ref={ref as any}
      className={cn("reveal", inView && "is-in", className)}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

/* ───────────────────────────────────────────────────────────
   Waveform — a live recording visual. Bars pulse while
   `active`; when stopped it shows a calm resting height.
   Pure CSS (the wave-bar keyframe) — no audio analysis.
──────────────────────────────────────────────────────────── */
export function Waveform({
  active,
  bars = 28,
  className,
}: {
  active: boolean;
  bars?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex h-8 items-center gap-[3px] overflow-hidden", className)}
      aria-hidden
    >
      {Array.from({ length: bars }).map((_, i) => {
        // Whole numbers + longhand animation props so the server-rendered
        // HTML and the client hydration emit byte-identical style.
        const height = Math.round(20 + Math.abs(Math.sin(i * 0.9) * 60) + (i % 3) * 6);
        const durations = ["0.7", "0.8", "0.9", "1"];
        const dur = durations[i % 4];
        const delay = (i * 2) / 100;
        return (
          <span
            key={i}
            data-wave
            className={cn("w-[3px] rounded-full bg-primary", !active && "opacity-30")}
            style={{
              height: active ? `${height}%` : "30%",
              transformOrigin: "center",
              transition: "opacity .3s ease, height .3s ease",
              animationName: active ? "wave-bar" : "none",
              animationDuration: `${dur}s`,
              animationTimingFunction: "ease-in-out",
              animationDelay: `${delay}s`,
              animationIterationCount: "infinite",
              animationPlayState: "running",
            }}
          />
        );
      })}
    </div>
  );
}

/* ───────────────────────────────────────────────────────────
   ScoreTrend — a tiny hand-drawn sparkline of your last
   attempts, oldest → newest, with the most recent dot.
──────────────────────────────────────────────────────────── */
export function ScoreTrend({
  scores,
  width = 168,
  height = 44,
}: {
  /** most recent last */
  scores: number[];
  width?: number;
  height?: number;
}) {
  if (scores.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        no attempts yet on this one
      </span>
    );
  }
  const pad = 6;
  const min = Math.min(...scores, 0);
  const max = Math.max(...scores, 100);
  const span = max - min || 1;
  const n = scores.length;
  const pts = scores.map((s, i) => {
    const x = n === 1 ? width / 2 : pad + (i / (n - 1)) * (width - pad * 2);
    const y = height - pad - ((s - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];

  return (
    <svg width={width} height={height} aria-label={`Score trend, ${n} attempts`} role="img">
      {/* baseline */}
      <line x1="0" y1={height - 3} x2={width} y2={height - 3} className="stroke-muted" strokeWidth="1" strokeDasharray="3 4" />
      <path d={line} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 3.5 : 2} className={i === pts.length - 1 ? "fill-primary" : "fill-primary/40"} />
      ))}
      <text x={last[0]} y={last[1] - 7} textAnchor={last[0] > width / 2 ? "end" : "start"} className="fill-foreground" fontSize="10" fontWeight="600">
        {scores[scores.length - 1]}
      </text>
    </svg>
  );
}
