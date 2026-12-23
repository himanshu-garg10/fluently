import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, Geist_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { ThemeProvider } from "@/components/theme-provider";

/* The two voices of the app: Fraunces carries the big display moments,
   Hanken Grotesk does the everyday reading. */
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_NAME = "Fluently";
const SITE_DESC =
  "Level-based English speaking practice: listen to a model, record yourself, and get a match score — plus an AI conversation partner and actor-style speaking techniques.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluently.vercel.app"),
  title: {
    default: `${SITE_NAME} — English Speaking Practice`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESC,
  keywords: [
    "English speaking practice",
    "pronunciation trainer",
    "AI English conversation partner",
    "tongue twisters",
    "shadowing technique",
    "speak English",
    "fluency",
    "read aloud practice",
  ],
  openGraph: {
    title: `${SITE_NAME} — Level-based English Speaking Practice`,
    description: SITE_DESC,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — English Speaking Practice`,
    description: SITE_DESC,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${hanken.variable} ${fraunces.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="paper-grain relative min-h-full flex flex-col">
        <ThemeProvider>
          <SiteNav />
          <main className="relative z-10 flex-1">{children}</main>
          <footer className="relative z-10 border-t border-border py-8">
            <div className="mx-auto max-w-6xl px-4 text-sm text-muted-foreground">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  <strong className="font-display text-foreground">Fluently</strong>{" "}
                  — practice English out loud, one paragraph at a time.
                </p>
                <p>Nothing here is an exam. Your data stays on your device.</p>
              </div>
            </div>
          </footer>
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
