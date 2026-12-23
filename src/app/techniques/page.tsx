import type { Metadata } from "next";
import { TechniquesClient } from "./client";

export const metadata: Metadata = {
  title: "Speaking Techniques — Actor-Style Drills with Audio Demos",
  description:
    "Diaphragm breathing, hand-on-mouth speaking, shadowing, tongue twisters, intonation and confidence drills — each with step-by-step instructions, an animated demo and audio examples.",
  alternates: { canonical: "/techniques" },
};

export default function TechniquesPage() {
  return <TechniquesClient />;
}
