import { NextRequest, NextResponse } from "next/server";

/**
 * Optional AI grading of a practice session.
 * Body: { apiKey, model?, target, transcript, provider? }
 * Returns: { score, feedback, missing, tips }
 */
/** Server-side fallback key — set OPENAI_API_KEY (or ANTHROPIC_API_KEY) on the host. */
function serverKey(provider: string) {
  if (provider === "anthropic") return process.env.ANTHROPIC_API_KEY ?? "";
  return process.env.OPENAI_API_KEY ?? "";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const provider: string =
    body?.provider && body.provider !== "none" ? body.provider : "openai";
  const apiKey: string = body?.apiKey || serverKey(provider);
  const target: string = body?.target ?? "";
  const transcript: string = body?.transcript ?? "";

  if (!apiKey || !target || !transcript) {
    return NextResponse.json(
      { error: "No API key available. Set OPENAI_API_KEY on the server, or add one in Settings." },
      { status: 400 },
    );
  }

  const prompt = `You are an English pronunciation and fluency coach. A learner was supposed to say this exactly:
"""${target}"""
What they actually said (transcribed) is:
"""${transcript}"""

Score 0–100 for how closely the spoken version matches the target in word choice, word order and completeness. Ignore pronunciation (you cannot hear it) — judge only words, order and completeness. Reply with ONLY valid JSON, no prose:
{"score": <number>, "feedback": "<one warm sentence>", "missing": ["<target words not said>"], "tips": ["<one concrete tip>"]}`;

  try {
    if (provider === "anthropic") {
      const model = body?.model || "claude-haiku-4-5";
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model,
          max_tokens: 400,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.find((b: any) => b.type === "text")?.text ?? "";
      return NextResponse.json(parseGrade(text));
    }
    const model = body?.model || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
      }),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content ?? "";
    return NextResponse.json(parseGrade(text));
  } catch (e: any) {
    return NextResponse.json({ error: `Grading failed: ${e?.message ?? e}` }, { status: 502 });
  }
}

function parseGrade(raw: string) {
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const obj = JSON.parse(cleaned);
    return {
      score: Math.max(0, Math.min(100, Number(obj.score) || 0)),
      feedback: String(obj.feedback ?? ""),
      missing: Array.isArray(obj.missing) ? obj.missing : [],
      tips: Array.isArray(obj.tips) ? obj.tips : [],
    };
  } catch {
    return { error: "Could not parse grade response." };
  }
}
