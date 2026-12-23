"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Mic,
  Send,
  Volume2,
  Loader2,
  AlertCircle,
  RotateCcw,
  Settings as SettingsIcon,
  Ear,
} from "lucide-react";
import { LEVELS } from "@/lib/levels";
import { useAppStore } from "@/lib/store";
import { speak, stopSpeaking, transcribe, sttSupported } from "@/lib/web-speech";
import { useRecorder } from "@/hooks/use-recorder";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

const TOPICS = [
  "Introduce yourself",
  "Your favorite food",
  "A recent trip",
  "Work / studies",
  "Movies & TV",
  "Your city",
  "A skill you're learning",
  "Free talk",
];

interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
  correction?: string;
}

const GREETING: Msg = {
  id: 0,
  role: "assistant",
  text: "Hi! I'm Fluen, your practice partner. Pick a topic below (or just start talking) and we'll keep it simple. I'll listen, reply in plain English, and gently point out at most one thing to polish per turn.",
};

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

  // Ask the server whether it already has an AI key configured.
  useEffect(() => {
    fetch("/api/chat/config")
      .then((r) => r.json())
      .then((c) => setServerHasKey(Boolean(c.openai || c.anthropic)))
      .catch(() => setServerHasKey(false));
  }, []);

  const { settings, addChatLog } = useAppStore();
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
    speak(text, { voice: settings.voice, rate: settings.rate, pitch: 1 });
  }

  async function sendUser(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    setError(null);
    const userMsg: Msg = { id: idRef.current++, role: "user", text: trimmed };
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
          messages: history.map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      const reply: string = data.reply;
      const match = reply.match(/\(gentle fix: "?([^"()]+)"? should be "?([^"()]+)"?\)/i);
      const correction = match ? `“${match[1]}” → “${match[2]}”` : undefined;
      const clean = reply.replace(match ? match[0] : "", "").trim();
      setMessages((prev) => [
        ...prev,
        { id: idRef.current++, role: "assistant", text: clean, correction },
      ]);
      if (navigator.vibrate) navigator.vibrate(40);
      speakOut(clean);
    } catch (e: any) {
      if (e?.message?.includes("API key")) {
        setError(
          "No AI provider connected. Add an OpenAI or Anthropic key in Settings — or just type and read my replies out loud instead.",
        );
      } else {
        setError(e?.message ?? "Could not reach the AI. Check your connection or API key.");
      }
    } finally {
      setBusy(false);
      addChatLog({
        date: Date.now(),
        turns: Math.floor((history.length - 1) / 1),
        topic,
      });
    }
  }

  async function startVoice() {
    if (listening) {
      // stop the live STT session and send whatever we captured
      await stopVoiceAndSend();
      return;
    }
    setError(null);
    if (!sttSupported()) {
      setError("Live voice input isn't available in this browser — type instead, or use the record button to send a voice memo.");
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

  /** Record a voice memo with MediaRecorder and send its transcription */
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
        setError("Voice memo recorded, but transcription failed — play it back below to compare with the AI.");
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
    <div className="mx-auto flex max-w-4xl flex-col px-4 py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <MessageCircle className="size-6 text-primary" /> AI conversation
          </h1>
          <p className="text-sm text-muted-foreground">
            Speak or type. Fluen listens, replies in plain English, and corrects
            just one thing at a time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-44">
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMessages([GREETING])}
            aria-label="Reset conversation"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </div>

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
              className={cn(
                "flex",
                m.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[78%] rounded-xl px-3.5 py-2.5 text-[15px] leading-6",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-card",
                )}
              >
                {m.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-xs font-semibold text-primary">
                      Fluen
                    </span>
                    {m.correction && (
                      <Badge variant="outline" className="text-xs">
                        fix · {m.correction}
                      </Badge>
                    )}
                    <button
                      onClick={() => speakOut(m.text)}
                      className="ml-auto rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                      aria-label="Read aloud"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                )}
                {m.text}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 rounded-xl bg-card px-3.5 py-2.5 text-sm text-muted-foreground w-fit">
              <Loader2 className="size-4 animate-spin" /> Fluen is thinking…
            </div>
          )}
        </div>

        {/* Input row */}
        <div className="border-t p-3">
          {listening && (
            <div className="mb-2 flex items-center gap-2 text-sm text-rose-500">
              <Ear className="size-4 animate-pulse" />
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
                className={cn("h-12 shrink-0", listening && "bg-rose-500")}
                aria-label="Voice input"
              >
                <Mic className="size-5" />
              </Button>
            ) : (
              <Button
                onClick={recordMemo}
                variant={listening ? "default" : "outline"}
                className={cn("h-12 shrink-0", listening && "bg-rose-500")}
                aria-label="Record voice memo"
              >
                <Mic className="size-5" />
              </Button>
            )}
            <Button
              onClick={() => sendUser(input)}
              disabled={busy || (!input.trim() && !listening)}
              className="h-12 shrink-0"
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
                <SettingsIcon className="size-3" /> Settings
              </Link>
            </div>
          )}
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Tip: tap the speaker icon on any reply to shadow it — listen, then
            repeat it out loud.
          </p>
        </div>
      </Card>

      {/* Voice settings */}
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
            onValueChange={(v) =>
              useAppStore.getState().setSettings({ rate: v[0] / 100 })
            }
            className="w-40"
          />
          <span className="text-sm text-muted-foreground">
            {Math.round(settings.rate * 100)}%
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                speakOut(
                  "Hi, I'm Fluen. This is how I sound when I reply to you. We can talk about anything, at your pace.",
                )
              }
            >
              <Volume2 className="size-4" /> Test voice
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
