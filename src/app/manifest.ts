import type { MetadataRoute } from "next";

const BASE =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluently.vercel.app";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fluently — English Speaking Practice",
    short_name: "Fluently",
    description:
      "Level-based English speaking practice: listen, record, score, and talk with an AI partner.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#4338ca",
    icons: [
      {
        src: "/icon.png?size=192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png?size=512",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcuts: [
      { name: "Practice", url: `${BASE}/practice` },
      { name: "Talk to the AI", url: `${BASE}/ai-speak` },
      { name: "Techniques", url: `${BASE}/techniques` },
    ],
  };
}
