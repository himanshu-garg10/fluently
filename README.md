# Fluently 🎤

**Level-based English speaking practice** — listen to a model voice, speak out loud, get scored, and talk with an AI conversation partner. No exams, no locked levels: just three rungs of difficulty (Basic → Good → Hard) and everything you need to improve real speaking.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Zustand · Supabase (optional)**.

## Features

### 📖 Practice — paragraph library
- **Basic / Good / Hard** paragraphs, chosen freely — nothing to clear or unlock.
- **Model voice (TTS)** at any speed, including a slowest "careful" version.
- **Record & score**: mic recording with live browser transcription and an
  order-preserving word-match score, with missing words highlighted.
- Progress per paragraph (best & last score) kept on-device; optional
  cross-device sync via Supabase.

### 🤖 AI conversation ("AI Speak")
- Pick a **topic + level**; Fluen replies in plain English and gently corrects
  at most one thing per reply.
- **Voice in** (live transcription or voice-memo recording) and **voice out**
  (every reply is read aloud for shadowing).
- Works with **OpenAI or Anthropic** — add your key in Settings; it is stored
  only in your browser and sent to the provider through a small server proxy.

### 🎭 Technique library
- Actor-style drills: diaphragm breathing, hand-on-mouth speaking, shadowing,
  tongue twisters, intonation, record-and-compare, exaggerated mannerisms,
  strategic pausing…
- Each card has an **animated SVG demo** (no video files needed),
  step-by-step instructions, and **audio examples** you can press play on.

### ✨ Also
- Light/dark theme, PWA manifest, SEO (sitemap, robots, Open Graph image,
  JSON-LD), speed insights, fully offline-capable core (progress in
  `localStorage`; AI is the only optional network feature).

## Getting started

```bash
npm install
npm run dev
# http://localhost:3000
```

### Environment variables (all optional)

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Used for sitemap/robots/OG links (set to your production URL) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Enable cross-device progress sync (run `supabase/schema.sql` first) |

AI chat keys are entered per-user in the app's **Settings** page — no
server-side keys are required.

## Deployment

Deploys cleanly to **Vercel** (recommended) or any Node host:

```bash
npx vercel deploy -y        # on Vercel, link the repo for auto-deploys
```

Set `NEXT_PUBLIC_SITE_URL` to your production URL so SEO metadata is correct.
The app is static-first with two small dynamic API routes (`/api/chat`,
`/api/grade`), so no database or build secrets are needed.

## Scoring, privacy & limits

- Transcription uses the browser's Web Speech API — best in **Chrome/Edge**;
  Firefox/Safari fall back to manual compare (recording still works).
- Recordings and progress never leave the device; only AI chat text goes to
  the provider you choose, using the key you entered.

## Project structure

```
src/
├── app/
│   ├── page.tsx            # Home (SEO-rich, JSON-LD)
│   ├── practice/           # Paragraph library + recorder + scoring
│   ├── ai-speak/           # AI conversation partner
│   ├── techniques/         # Technique library with animated demos
│   ├── settings/           # API key, voice, progress management
│   ├── api/chat, api/grade # AI provider proxy routes
│   ├── sitemap.ts, robots.ts, opengraph-image.tsx, manifest.ts, icon.tsx
├── components/             # UI (shadcn), nav, animations, score ring
├── hooks/use-recorder.ts   # MediaRecorder wrapper
└── lib/                    # paragraphs, techniques, TTS/STT, store, supabase
supabase/schema.sql         # optional progress-sync schema
```
