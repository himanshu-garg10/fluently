export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  );
}

export function siteJsonLd(base: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Fluently",
    url: base,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web Browser",
    description:
      "Level-based English speaking practice: listen to a model, record yourself, get a word-match score, and talk with an AI conversation partner.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Basic, Good and Hard paragraph library",
      "Text-to-speech model voice with adjustable speed",
      "Microphone recording with instant word-match scoring",
      "AI conversation partner with gentle corrections",
      "Actor-style speaking techniques with animated demos",
    ],
  };
}
