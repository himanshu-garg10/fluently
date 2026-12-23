import type { Metadata } from "next";
import { ScenariosClient } from "./client";

export const metadata: Metadata = {
  title: "Real-Life Scenarios — English Situations You Will Face",
  description:
    "Practice eight everyday English situations out loud: a job interview, ordering food, a hospital call, a doctor visit, market bargaining, a short presentation, and more. Each comes with three follow-up questions you answer by voice.",
  alternates: { canonical: "/scenarios" },
};

export default function ScenariosPage() {
  return <ScenariosClient />;
}
