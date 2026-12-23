"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Settings as SettingsIcon,
  KeyRound,
  Volume2,
  Trash2,
  ShieldCheck,
  Database,
  Brain,
  Languages,
  Lightbulb,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { listEnglishVoices, speak, ttsSupported } from "@/lib/web-speech";
import { supabaseConfigured } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SettingsClient() {
  const { settings, setSettings, resetProgress, records, chatLog, totalSeconds } = useAppStore();
  const [showKey, setShowKey] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saved, setSaved] = useState(false);

  const voices = useMemo(() => listEnglishVoices(), []);
  const hasData =
    Object.keys(records).length > 0 || chatLog.length > 0;

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <SettingsIcon className="size-6 text-primary" /> Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Everything is saved in your browser — nothing is sent to a server
            unless you add an AI key.
          </p>
        </div>
        {saved && (
          <Badge variant="secondary" className="gap-1">
            <ShieldCheck className="size-3" /> saved
          </Badge>
        )}
      </div>

      <div className="space-y-5">
        {/* AI provider */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Brain className="size-4 text-primary" /> AI conversation partner
            </CardTitle>
            <CardDescription>
              Optional. Add a key to unlock the AI on the Talk page. Your key
              never leaves this device except to call the provider directly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
                <span className="text-sm font-medium">Provider</span>
                <Select
                  value={settings.provider}
                  onValueChange={(v) => {
                    setSettings({ provider: v as any, model: v === "anthropic" ? "claude-haiku-4-5" : "gpt-4o-mini" });
                    flashSaved();
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Off</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="anthropic">Anthropic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {settings.provider !== "none" && (
              <>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-sm font-medium">
                    <KeyRound className="size-3.5" /> API key
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type={showKey ? "text" : "password"}
                      value={settings.apiKey}
                      placeholder={settings.provider === "anthropic" ? "sk-ant-…" : "sk-…"}
                      onChange={(e) => setSettings({ apiKey: e.target.value })}
                      onBlur={flashSaved}
                      autoComplete="off"
                    />
                    <Button
                      variant="outline"
                      onClick={() => setShowKey((s) => !s)}
                      className="shrink-0"
                    >
                      {showKey ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {settings.provider === "openai"
                      ? "Get one at platform.openai.com → API keys."
                      : "Get one at console.anthropic.com → API keys."}{" "}
                    It is used only from your browser, via a small proxy in this app.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Model</label>
                  <div className="flex flex-wrap gap-2">
                    {(settings.provider === "anthropic"
                      ? ["claude-haiku-4-5", "claude-sonnet-4-5", "claude-opus-4-1"]
                      : ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"]
                    ).map((m) => (
                      <Button
                        key={m}
                        variant={settings.model === m ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setSettings({ model: m });
                          flashSaved();
                        }}
                      >
                        {m}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Voice */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="size-4 text-primary" /> Voice
            </CardTitle>
            <CardDescription>
              The voice used to read model paragraphs and AI replies. Use your
              device's English voices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!ttsSupported() ? (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
                This browser doesn't expose speech voices. Practice still works
                (record + type), but audio demos and model readings need Chrome
                or Edge.
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Voice</label>
                  <div className="flex gap-2">
                    <Select
                      value={settings.voice || "__default__"}
                      onValueChange={(v) => {
                        setSettings({ voice: v === "__default__" ? "" : v });
                        flashSaved();
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Browser default" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__default__">Browser default</SelectItem>
                        {voices.map((v) => (
                          <SelectItem key={v.name} value={v.name}>
                            {v.name} · {v.lang}
                            {v.default ? " (default)" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      className="shrink-0"
                      onClick={() =>
                        speak("Hi, this is how I will sound when I read the paragraphs and the AI replies for you.", {
                          voice: settings.voice,
                          rate: settings.rate,
                        })
                      }
                    >
                      Test
                    </Button>
                  </div>
                </div>
              </>
            )}
            {/* target accent for the voice */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-sm font-medium">
                <Languages className="size-3.5" /> Speak in a
              </label>
              <div className="flex flex-wrap gap-2">
                {([
                  ["neutral", "Neutral"],
                  ["indian", "Indian"],
                  ["us", "US"],
                  ["uk", "UK"],
                ] as const).map(([id, label]) => (
                  <Button
                    key={id}
                    variant={settings.accent === id ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSettings({ accent: id });
                      flashSaved();
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                The model and the AI lean toward this accent when they read
                aloud. It only changes the voice, never the words.
              </p>
            </div>

            {/* hinglish helper */}
            <label className="flex items-center gap-3 text-sm">
              <Switch
                checked={settings.hinglish}
                onCheckedChange={(c) => {
                  setSettings({ hinglish: c });
                  flashSaved();
                }}
              />
              <span className="flex items-center gap-1.5">
                <Lightbulb className="size-4 text-primary" />
                Hinglish helper on the Talk page
              </span>
            </label>
            <p className="-mt-2 text-xs text-muted-foreground">
              When on, the Talk page shows a plain-Hindi meaning under harder
              words you say or read.
            </p>

            <label className="flex items-center gap-3 text-sm">
              <Switch
                checked={settings.autoPlayReplies}
                onCheckedChange={(c) => {
                  setSettings({ autoPlayReplies: c });
                  flashSaved();
                }}
              />
              Read AI replies out loud automatically on the Talk page
            </label>
          </CardContent>
        </Card>

        {/* Progress */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Database className="size-4 text-primary" /> Your progress
            </CardTitle>
            <CardDescription>
              {Math.round(totalSeconds / 60)} minutes of practice ·{" "}
              {Object.keys(records).length} paragraphs tried ·{" "}
              {chatLog.length} AI conversations.
              {supabaseConfigured()
                ? " Synced with Supabase."
                : " Stored only on this device."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
              disabled={!hasData}
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 className="size-4" /> Reset all progress
            </Button>
            <Link
              href="/practice"
              className="text-sm text-primary underline underline-offset-2"
            >
              Continue practicing →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset all progress?</DialogTitle>
            <DialogDescription>
              This permanently deletes your scores, history and total
              practice time on this device. Your settings and API key stay.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              <Trash2 className="size-4" /> Yes, reset
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
