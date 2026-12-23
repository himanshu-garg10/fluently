import type { Metadata } from "next";
import { AiSpeakClient } from "./client";

export const metadata: Metadata = {
  title: "Talk to Fluen — Your AI English Conversation Partner",
  description:
    "Practice real conversations with Fluen, an AI speaking partner. Speak by voice or type, get gentle one-line corrections, and listen to every reply read out loud for shadowing.",
  alternates: { canonical: "/ai-speak" },
};

export default function AiSpeakPage() {
  return <AiSpeakClient />;
}
