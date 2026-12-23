import { ImageResponse } from "next/og";


export const alt = "Fluently — English speaking practice";
export const contentType = "image/png";

export const size = {
  width: 1200,
  height: 630,
};

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4338ca 100%)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#818cf8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
            }}
          >
            🎤
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: -0.5,
              display: "flex",
            }}
          >
            Fluently
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            Speak English
            <br />
            out loud.
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 30,
              opacity: 0.8,
              maxWidth: 820,
              display: "flex",
            }}
          >
            Level-based paragraph practice · AI conversation partner ·
            actor-style techniques with audio &amp; animated demos
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 22, opacity: 0.75 }}>
          <div
            style={{
              border: "2px solid rgba(255,255,255,0.35)",
              borderRadius: 999,
              padding: "8px 22px",
              display: "flex",
            }}
          >
            Basic · Good · Hard
          </div>
          <div
            style={{
              border: "2px solid rgba(255,255,255,0.35)",
              borderRadius: 999,
              padding: "8px 22px",
              display: "flex",
            }}
          >
            Record &amp; score yourself
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
