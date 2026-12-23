import { NextRequest, NextResponse } from "next/server";

const MAX_TURNS = 40;

function openaiHeaders(apiKey: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
}

function anthropicHeaders(apiKey: string) {
  return {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
    "anthropic-version": "2023-06-01",
    // required when calling Anthropic from a serverless / proxy context
    "anthropic-dangerous-direct-browser-access": "true",
  };
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

function buildSystemPrompt(topic: string, level: string, accent?: string): string {
  const accentLine =
    accent && accent !== "neutral"
      ? `Lean naturally toward ${accent === "indian" ? "Indian" : accent === "uk" ? "British" : "American"} phrasing where it fits, without forcing it.`
      : "";
  return [
    "You are Fluen, a warm, patient English conversation coach.",
    `The learner chose level "${level}" and topic "${topic || "free talk"}". ${accentLine}`,
    "Keep replies SHORT: 2–4 sentences. Ask one question at a time.",
    "Match your vocabulary to the learner's ability, and gently correct at most one mistake per reply using: (gentle fix: '...' should be '...'). Never lecture.",
    "Be encouraging and natural. Never mention that you are an AI or a model.",
  ].join(" ");
}

/** Server-side fallback keys — configured once in the host's environment. */
function serverKey(provider: string) {
  if (provider === "anthropic") return process.env.ANTHROPIC_API_KEY ?? "";
  return process.env.OPENAI_API_KEY ?? "";
}

/**
 * Exposes only which providers are configured server-side (never the keys),
 * so the UI can hide the "add a key" banner when the server already has one.
 */
export function GET() {
  return NextResponse.json({
    openai: Boolean(process.env.OPENAI_API_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  // "none" (default in settings) means "use whatever the server has".
  const provider: string =
    body?.provider && body.provider !== "none"
      ? body.provider
      : "openai";
  const userKey: string = body?.apiKey ?? "";
  const apiKey: string = userKey || serverKey(provider);
  const model: string =
    (provider === "anthropic" && body?.model) ||
    (provider === "anthropic" ? "claude-haiku-4-5" : "gpt-4o-mini");
  const topic: string = body?.topic ?? "";
  const level: string = body?.level ?? "basic";
  const accent: string = body?.accent ?? "";
  const history: ChatMessage[] = Array.isArray(body?.messages)
    ? body.messages
        .filter(
          (m: ChatMessage) =>
            m && (m.role === "user" || m.role === "assistant") && m.content,
        )
        .slice(-MAX_TURNS)
    : [];

  if (!apiKey || !/^[a-zA-Z0-9._-]{10,}$/.test(apiKey)) {
    return NextResponse.json(
      {
        error:
          "No API key available. Add one in Settings, or configure OPENAI_API_KEY on the server.",
      },
      { status: 400 },
    );
  }
  if (!history.length) {
    return NextResponse.json(
      { error: "No messages." },
      { status: 400 },
    );
  }

  const messages = [
    { role: "system" as const, content: buildSystemPrompt(topic, level, accent) },
    ...history,
  ];

  try {
    if (provider === "anthropic") {
      const res = await fetch(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: anthropicHeaders(apiKey),
          body: JSON.stringify({
            model,
            max_tokens: 300,
            messages: messages
              .filter((m) => m.role !== "system")
              .map((m) => ({ role: m.role, content: m.content })),
            system: buildSystemPrompt(topic, level, accent),
          }),
        },
      );
      if (!res.ok) {
        const err = await res.text();
        return NextResponse.json(
          { error: `Provider error ${res.status}: ${err.slice(0, 300)}` },
          { status: 502 },
        );
      }
      const data = await res.json();
      const text = data.content
        ?.filter((b: any) => b.type === "text")
        .map((b: any) => b.text)
        .join("")
        .trim();
      return NextResponse.json({ reply: text });
    }

    // OpenAI (or OpenAI-compatible)
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: openaiHeaders(apiKey),
      body: JSON.stringify({ model, messages, max_tokens: 300 }),
    });
    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json(
        { error: `Provider error ${res.status}: ${err.slice(0, 300)}` },
        { status: 502 },
      );
    }
    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return NextResponse.json({ error: "Empty reply from provider." }, { status: 502 });
    return NextResponse.json({ reply });
  } catch (e: any) {
    return NextResponse.json(
      { error: `Network error: ${e?.message ?? e}` },
      { status: 502 },
    );
  }
}
