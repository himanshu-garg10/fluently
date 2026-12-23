import { ImageResponse } from "next/og";

export const contentType = "image/png";
export const sizes = [16, 32, 48, 192, 512];

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #4338ca, #818cf8)",
          borderRadius: "22%",
          color: "#fff",
          fontSize: 60,
        }}
      >
        🎤
      </div>
    ),
    {
      width: 512,
      height: 512,
      headers: { "content-type": "image/png" },
    },
  );
}
