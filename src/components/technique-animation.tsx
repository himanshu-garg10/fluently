"use client";

/**
 * Animated SVG "video" loops that show how to do each technique.
 * Pure CSS/SVG — no video files needed, works offline.
 */
import type { TechniqueFocus } from "@/lib/types";

export function TechniqueAnimation({
  focus,
  className,
}: {
  focus: TechniqueFocus;
  className?: string;
}) {
  switch (focus) {
    case "breathing":
      return <BreathingAnim className={className} />;
    case "articulation":
      return <ArticulationAnim className={className} />;
    case "intonation":
      return <IntonationAnim className={className} />;
    case "fluency":
      return <FluencyAnim className={className} />;
    case "shadowing":
      return <ShadowingAnim className={className} />;
    case "confidence":
      return <ConfidenceAnim className={className} />;
    case "pronunciation":
    default:
      return <PronunciationAnim className={className} />;
  }
}

function Frame({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={
        "relative overflow-hidden rounded-xl border bg-gradient-to-br from-accent/60 to-muted/60 " +
        (className ?? "")
      }
    >
      <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
          Animated demo
        </span>
        <span>{label}</span>
      </div>
      <div className="flex items-center justify-center p-3">{children}</div>
    </div>
  );
}

/* Breathing: chest/tummy rise & fall */
function BreathingAnim({ className }: { className?: string }) {
  return (
    <Frame label="belly rises on inhale" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        {/* person */}
        <circle cx="60" cy="30" r="14" className="fill-foreground/70" />
        <path d="M60 44 L60 78" stroke="currentColor" strokeWidth="5" className="stroke-foreground/70" />
        {/* belly */}
        <ellipse
          cx="60" cy="70" rx="22" ry="14"
          className="fill-primary/40 stroke-primary"
          style={{ transformOrigin: "60px 70px", animation: "belly 4s ease-in-out infinite" }}
        />
        {/* breath waves */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${110 + i * 18} 40 q 12 12 0 ${24 + i * 4} q -12 ${12 + i * 2} 0 ${28}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="stroke-primary/60"
            style={{ animation: `flow 3s ease-in-out ${i * 0.5}s infinite` }}
          />
        ))}
        <text x="110" y="98" fontSize="11" className="fill-muted-foreground">
          in · 4 — out · 6
        </text>
        <style>{`
          @keyframes belly { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }
          @keyframes flow { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
        `}</style>
      </svg>
    </Frame>
  );
}

/* Hand-on-mouth / articulation: hand slides over mouth, speech bubbles slow down */
function ArticulationAnim({ className }: { className?: string }) {
  return (
    <Frame label="hand on mouth = slow & clear" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        <circle cx="50" cy="45" r="16" className="fill-foreground/70" />
        <path d="M38 52 q 12 10 24 0" fill="none" stroke="currentColor" strokeWidth="2.5" className="stroke-foreground/70" />
        {/* hand */}
        <g style={{ transformOrigin: "80px 60px", animation: "handon 3s ease-in-out infinite" }}>
          <path d="M72 62 q 6 -14 22 -10 q 12 3 8 16 q -2 10 -16 10 q -14 0 -14 -16" className="fill-amber-400/80 stroke-amber-500" strokeWidth="1.5" />
        </g>
        {/* slow speech bubbles */}
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={118}
            cy={30 + i * 16}
            r={4}
            className="fill-primary"
            style={{ animation: `drift ${4 + i * 0.4}s ease-in-out ${i * 0.35}s infinite` }}
          />
        ))}
        <text x="112" y="100" fontSize="11" className="fill-muted-foreground">feel each vowel</text>
        <style>{`
          @keyframes handon { 0%,100% { transform: translateY(-26px) } 45%,60% { transform: translateY(0px) } }
          @keyframes drift { 0% { opacity: 0; transform: translateX(0) } 30% { opacity: 1 } 100% { opacity: 0; transform: translateX(28px) } }
        `}</style>
      </svg>
    </Frame>
  );
}

/* Intonation: pitch curve up/down */
function IntonationAnim({ className }: { className?: string }) {
  return (
    <Frame label="questions rise, statements fall" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        <line x1="20" y1="80" x2="160" y2="80" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
        <path d="M25 60 C 50 30, 90 20, 130 45 S 155 60 155 40" fill="none" stroke="currentColor" strokeWidth="3" className="stroke-primary" strokeDasharray="220" />
        <circle r="5" className="fill-amber-500" style={{ animation: "pitchrun 4s linear infinite" }} />
        <text x="24" y="96" fontSize="11" className="fill-muted-foreground">^ question</text>
        <text x="120" y="96" fontSize="11" className="fill-muted-foreground">v statement</text>
        <style>{`
          @keyframes pitchrun {
            0% { offset-distance: 0% } 100% { offset-distance: 100% }
          }
        `}</style>
      </svg>
    </Frame>
  );
}

/* Fluency: wave of steady words */
function FluencyAnim({ className }: { className?: string }) {
  return (
    <Frame label="smooth, even rhythm — no ums" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        <path d="M10 60 q 12 -30 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0" fill="none" stroke="currentColor" strokeWidth="3" className="stroke-emerald-500" strokeLinecap="round" />
        {["a", "we", "did", "not", "wait"].map((w, i) => (
          <text key={i} x={16 + i * 33} y="92" fontSize="10" className="fill-muted-foreground" textAnchor="middle">{w}</text>
        ))}
        <circle r="4" className="fill-foreground" style={{ animation: "wave 3s linear infinite" }} />
        <style>{`
          @keyframes wave { 0%,100% { opacity: 0 } 10% { opacity: 1 } }
        `}</style>
      </svg>
    </Frame>
  );
}

/* Shadowing: two waves, second lags behind first */
function ShadowingAnim({ className }: { className?: string }) {
  return (
    <Frame label="echo the voice half a beat late" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        <path d="M15 45 q 10 -22 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="currentColor" strokeWidth="3" className="stroke-primary" />
        <path d="M25 75 q 10 -22 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="currentColor" strokeWidth="3" className="stroke-amber-500" strokeDasharray="4 6" />
        <text x="15" y="34" fontSize="11" className="fill-muted-foreground">their voice</text>
        <text x="15" y="98" fontSize="11" className="fill-muted-foreground">yours, half a beat behind</text>
        <style>{`
          .dashmove { animation: dashmove 2s linear infinite; }
          @keyframes dashmove { to { stroke-dashoffset: -20; } }
        `}</style>
      </svg>
    </Frame>
  );
}

/* Confidence: big open posture vs small hunched */
function ConfidenceAnim({ className }: { className?: string }) {
  return (
    <Frame label="open posture, finished endings" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        {/* confident figure */}
        <g>
          <circle cx="55" cy="28" r="10" className="fill-foreground/70" />
          <path d="M55 38 L55 72 M55 48 L38 38 M55 48 L72 56" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="stroke-emerald-500" fill="none" />
          <path d="M45 86 L55 72 L65 86" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="stroke-emerald-500" fill="none" />
          <text x="30" y="102" fontSize="10" className="fill-muted-foreground">open</text>
        </g>
        {/* arrow */}
        <path d="M95 50 L120 50" stroke="currentColor" strokeWidth="2.5" className="stroke-foreground/40" markerEnd="url(#ar)" />
        <defs>
          <marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" className="fill-foreground/40" />
          </marker>
        </defs>
        {/* small figure */}
        <g opacity="0.6">
          <circle cx="145" cy="46" r="8" className="fill-foreground/50" />
          <path d="M145 54 q 4 10 0 22" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="stroke-rose-400" fill="none" />
          <text x="128" y="102" fontSize="10" className="fill-muted-foreground">hunched</text>
        </g>
      </svg>
    </Frame>
  );
}

/* Pronunciation: mouth shaping vowels */
function PronunciationAnim({ className }: { className?: string }) {
  return (
    <Frame label="lips & tongue shape the sound" className={className}>
      <svg width="180" height="110" viewBox="0 0 180 110" aria-hidden>
        {["o", "a", "u", "i"].map((v, i) => {
          const x = 25 + i * 40;
          const ry = i === 0 ? 12 : i === 1 ? 15 : i === 2 ? 6 : 4;
          return (
            <g key={v}>
              <ellipse cx={x} cy="45" rx="14" ry={ry} className="fill-none stroke-rose-400" strokeWidth="3"
                style={{ animation: `morph 2.4s ease-in-out ${i * 0.5}s infinite`, transformOrigin: `${x}px 45px` }} />
              <text x={x} y="80" fontSize="14" className="fill-foreground text-center">{v}</text>
            </g>
          );
        })}
        <text x="150" y="100" fontSize="10" className="fill-muted-foreground">round · wide · small · tight</text>
        <style>{`
          @keyframes morph { 0%,100% { transform: scale(1) } 25% { transform: scale(1.3) } }
        `}</style>
      </svg>
    </Frame>
  );
}
