import type { Metadata } from "next";
import { PracticeClient } from "./client";

export const metadata: Metadata = {
  title: "Practice Out Loud — Listen, Record & Score",
  description:
    "Pick a Basic, Good or Hard paragraph, listen to the model voice, record yourself, and get a word-match score instantly. No levels to clear — practice where you want.",
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  return <PracticeClient />;
}
