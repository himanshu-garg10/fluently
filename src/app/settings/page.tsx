import type { Metadata } from "next";
import { SettingsClient } from "./client";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Connect an optional AI key, choose your voice, and manage your practice progress. Everything stays on your device.",
  robots: { index: false, follow: false },
};

export default function SettingsPage() {
  return <SettingsClient />;
}
