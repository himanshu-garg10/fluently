"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  Send,
  Volume2,
  Loader2,
  AlertCircle,
  RotateCcw,
  Languages,
  Lightbulb,
  ArrowUpRight,
  Theater,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { GLOSSARY } from "@/lib/glossary";
import { useAppStore } from "@/lib/store";
import {
  speak,
  stopSpeaking,
  transcribe,
  sttSupported,
  type Accent,
} from "@/lib/web-speech";
import { useRecorder } from "@/hooks/use-recorder";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Ink, Reveal } from "@/components/primitives";

const TOPICS = [
  "Introduce yourself",
  "Your favorite food",
  "A recent trip",
  "Work or studies",
  "Movies & TV",
  "Your city",
  "A skill you are learning",
  "Free talk",
];

const ACCENTS: { id: Accent; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "indian", label: "Indian" },
  { id: "us", label: "US" },
  { id: "uk", label: "UK" },
];

interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
  correction?: string;
  /** Hinglish helper: glossary words found in this message */
  hints?: { word: string; hindi: string }[];
}

const GREETING: Msg = {
  id: 0,
  role: "assistant",
  text: "Hi. I am Fluen, your practice partner. Pick a topic, or just start talking. I will keep it simple, reply out loud, and gently point out at most one thing to polish.",
};

/** Find glossary words present in a piece of text. */
function findHints(text: string): { word: string; hindi: string }[] {
  const lower = text.toLowerCase();
  const found: { word: string; hindi: string }[] = [];
  for (const g of GLOSSARY) {
    const key = g.word.toLowerCase().split(" ")[0]; // match on the head word
    if (lower.includes(key)) found.push({ word: g.word, hindi: g.hindi });
    if (found.length >= 4) break;
  }
  return found;
}

export function AiSpeakClient() {
  const [topic, setTopic] = useState("Free talk");
  const [level, setLevel] = useState<string>("basic");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [serverHasKey, setServerHasKey] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat/config")
      .then((r) => r.json())
      .then((c) => setServerHasKey(Boolean(c.openai || c.anthropic)))
      .catch(() => setServerHasKey(false));
  }, []);

  const { settings, setSettings, addChatLog } = useAppStore();
  const recorder = useRecorder();
  const idRef = useRef(1);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, listening]);

  function speakOut(text: string) {
    stopSpeaking();
    speak(text, {
      voice: settings.voice,
      rate: settings.rate,
      accent: settings.accent,
    });
  }

  async function sendUser(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    setError(null);
    const userMsg: Msg = {
      id: idRef.current++,
      role: "user",
      text: trimmed,
      hints: settings.hinglish ? findHints(trimmed) : undefined,
    };
    const history = [...messages, userMsg];
    setMessages(history);
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: settings.provider,
          apiKey: settings.apiKey,
          model: settings.model,
          topic,
          level,
          accent: settings.accent,
          messages: history.map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      const reply: string = data.reply;
      const match = reply.match(
        /\(gentle fix: "?([^"()]+)"? should be "?([^"()]+)"?\)/i,
      );
      const correction = match ? `“${match[1]}” → “${match[2]}”` : undefined;
      const clean = match ? reply.replace(match[0], "").trim() : reply;
      setMessages((prev) => [
        ...prev,
        {
          id: idRef.current++,
          role: "assistant",
          text: clean,
          correction,
          hints: settings.hinglish ? findHints(clean) : undefined,
        },
      ]);
      if (settings.autoPlayReplies) speakOut(clean);
    } catch (e: any) {
      if (e?.message?.includes("API key")) {
        setError(
          "No AI provider connected. Add an OpenAI or Anthropic key in Settings, or just type and read the on-screen replies out loud yourself.",
        );
      } else {
        setError(e?.message ?? "Could not reach the AI. Check your connection or key.");
      }
    } finally {
      setBusy(false);
      addChatLog({
        date: Date.now(),
        turns: Math.max(1, Math.floor(history.length / 2)),
        topic,
      });
    }
  }

  async function startVoice() {
    if (listening) {
      await stopVoiceAndSend();
      return;
    }
    setError(null);
    if (!sttSupported()) {
      setError("Live voice input is not available in this browser. Type instead, or use the record button to send a voice memo.");
      return;
    }
    setListening(true);
    setInput("");
    try {
      const { text } = await transcribe((partial) => setInput(partial));
      setListening(false);
      if (text) sendUser(text);
    } catch (e: any) {
      setListening(false);
      if (e?.message === "stt-not-allowed")
        setError("Microphone permission was denied. Type instead.");
    }
  }

  async function recordMemo() {
    if (listening) return;
    setError(null);
    await recorder.start();
    setListening(true);
    setInput("");
    try {
      const { text } = await transcribe((partial) => setInput(partial));
      setListening(false);
      await recorder.stop();
      if (text.trim()) sendUser(text);
    } catch {
      setListening(false);
      if (recorder.audioUrl) {
        setError("Voice memo recorded, but transcription failed. Play it back below to compare with the AI.");
      }
    }
  }

  async function stopVoiceAndSend() {
    setListening(false);
    if (input.trim()) sendUser(input);
  }

  const hasKey =
    (settings.provider !== "none" && settings.apiKey.length > 0) ||
    serverHasKey;

  return (
    <div className="mx-auto flex max-w-4xl flex-col px-4 py-8 pb-24 sm:pb-10">
      <Reveal>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Talk to <Ink>Fluen</Ink>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Speak or type. Fluen listens, replies out loud, and corrects just
              one thing at a time.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMessages([GREETING])}
            aria-label="Reset conversation"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </Reveal>

      {/* topic / level / accent / hinglish */}
      <Reveal delay={60}>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TOPICS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={settings.accent}
            onValueChange={(v) => setSettings({ accent: v as Accent })}
          >
            <SelectTrigger className="w-32">
              <Languages className="mr-1 size-3.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACCENTS.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.label} accent
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            onClick={() => setSettings({ hinglish: !settings.hinglish })}
            className={cn(
              "press flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              settings.hinglish
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
            aria-pressed={settings.hinglish}
          >
            <Lightbulb className="size-3.5" />
            Hinglish helper
          </button>
        </div>
      </Reveal>

      {!hasKey && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-medium">AI replies need an API key.</p>
            <p className="text-muted-foreground">
              Add an OpenAI or Anthropic key in{" "}
              <Link href="/settings" className="text-amber-700 underline dark:text-amber-300">
                Settings
              </Link>{" "}
              (stored only in your browser). Until then, typing still works —
              read Fluen's on-screen replies out loud for practice.
            </p>
          </div>
        </div>
      )}

      {/* Chat panel */}
      <Card className="flex min-h-[380px] flex-1 flex-col overflow-hidden rounded-xl">
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto p-4"
          style={{ maxHeight: "52vh" }}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-xl px-3.5 py-2.5 text-[15px] leading-6",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-card",
                )}
              >
                {m.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-primary">
                      Fluen
                    </span>
                    {m.correction && (
                      <Badge variant="outline" className="text-xs">
                        fix · {m.correction}
                      </Badge>
                    )}
                    <button
                      onClick={() => speakOut(m.text)}
                      className={cn(
                        "ml-auto rounded p-1",
                        m.role === "assistant" &&
                          "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                      aria-label="Read aloud"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                )}
                {m.text}

                {m.hints && m.hints.length > 0 && (
                  <div
                    className={cn(
                      "mt-2 space-y-1 border-t pt-2 text-xs",
                      m.role === "user"
                        ? "border-white/20"
                        : "border-border",
                    )}
                  >
                    <p
                      className={cn(
                        "font-medium uppercase tracking-wide",
                        m.role === "user"
                          ? "text-white/70"
                          : "text-muted-foreground",
                      )}
                    >
                      Hinglish
                    </p>
                    {m.hints.map((h, i) => (
                      <p
                        key={i}
                        className={m.role === "user" ? "text-white/85" : "text-foreground/85"}
                      >
                        <span className="font-medium">{h.word}</span>{" "}
                        — {h.hindi}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex w-fit items-center gap-2 rounded-xl bg-card px-3.5 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Fluen is thinking…
            </div>
          )}
        </div>

        {/* Input row */}
        <div className="border-t p-3">
          {listening && (
            <div className="mb-2 flex items-center gap-2 text-sm text-rose-500">
              <Languages className="size-4 animate-pulse" />
              Listening — speak now, tap the mic again to send…
            </div>
          )}
          <div className="flex items-center gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!listening) sendUser(input);
                }
              }}
              placeholder={
                sttSupported()
                  ? "Type, or tap the mic and speak…"
                  : "Type your message…"
              }
              rows={2}
              className="min-h-[52px] flex-1 resize-none"
            />
            {sttSupported() ? (
              <Button
                onClick={startVoice}
                variant={listening ? "default" : "outline"}
                className={cn("press h-12 shrink-0", listening && "bg-rose-500")}
                aria-label="Voice input"
              >
                <Mic className="size-5" />
              </Button>
            ) : (
              <Button
                onClick={recordMemo}
                variant={listening ? "default" : "outline"}
                className={cn("press h-12 shrink-0", listening && "bg-rose-500")}
                aria-label="Record voice memo"
              >
                <Mic className="size-5" />
              </Button>
            )}
            <Button
              onClick={() => sendUser(input)}
              disabled={busy || (!input.trim() && !listening)}
              className="press h-12 shrink-0"
            >
              <Send className="size-5" />
            </Button>
          </div>
          {recorder.audioUrl && (
            <div className="mt-2">
              <audio controls src={recorder.audioUrl} className="h-8 w-full" />
            </div>
          )}
          {error && (
            <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <div>{error}</div>
              <Link
                href="/settings"
                className="ml-auto flex shrink-0 items-center gap-1 font-medium underline"
              >
                Settings
              </Link>
            </div>
          )}
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Tap the speaker on any reply to shadow it — listen, then repeat out loud.
          </p>
        </div>
      </Card>

      {/* Voice settings */}
      <Reveal delay={40}>
        <Card className="mt-4 rounded-xl">
          <CardContent className="flex flex-wrap items-center gap-4 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Volume2 className="size-4" /> Reply voice speed
            </div>
            <Slider
              value={[Math.round(settings.rate * 100)]}
              min={50}
              max={140}
              step={5}
              onValueChange={(v) => setSettings({ rate: v[0] / 100 })}
              className="w-40"
            />
            <span className="text-sm text-muted-foreground">
              {Math.round(settings.rate * 100)}%
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="press"
                onClick={() =>
                  speakOut(
                    "Hi, I am Fluen. This is how I sound when I reply to you. We can talk about anything, at your pace.",
                  )
                }
              >
                <Volume2 className="size-4" /> Test voice
              </Button>
            </div>
          </CardContent>
        </Card>
      </Reveal>

      {/* Next up */}
      <div className="mt-6">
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
              <span className="block font-medium">Practise a paragraph</span>
              <span className="text-xs text-muted-foreground">Listen, record, get a score</span>
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/scenarios"
            className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Theater className="size-4" />
            </span>
            <span className="flex-1">
              <span className="block font-medium">Run a real scene</span>
              <span className="text-xs text-muted-foreground">Interview, hospital call, market</span>
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
