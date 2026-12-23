import type { Metadata } from "next";
import { ProgressClient } from "./client";

export const metadata: Metadata = {
  title: "Your Progress — a quiet record of the work",
  description:
    "Days you practiced, your current streak, average score per level, and the words you miss most. No points, no badges — just where you stand, on your own device.",
  alternates: { canonical: "/progress" },
};

export default function ProgressPage() {
  return <ProgressClient />;
}
