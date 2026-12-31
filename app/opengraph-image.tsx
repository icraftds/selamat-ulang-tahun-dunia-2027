import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Hardoki — Harapan & Doa Kita";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 95%, #362651 0%, #160f2e 45%, #08071c 100%)",
          color: "#fff8ea",
          fontFamily: "Georgia, serif",
          position: "relative",
          padding: "64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "28px",
            padding: "10px 24px",
            borderRadius: "999px",
            border: "1px solid rgba(248, 212, 159, 0.35)",
            background: "rgba(255, 255, 255, 0.05)",
            color: "#f8d49f",
            fontSize: "22px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontFamily: "sans-serif",
            fontWeight: 700,
          }}
        >
          <span>✧</span>
          <span>HARDOKI · HARAPAN &amp; DOA KITA</span>
        </div>

        <div
          style={{
            fontSize: "84px",
            lineHeight: 1.08,
            textAlign: "center",
            color: "#fff8ea",
            marginBottom: "22px",
          }}
        >
          Selamat ulang tahun,{" "}
          <span style={{ color: "#fbd3a0", fontStyle: "italic" }}>Dunia!</span>
        </div>

        <div
          style={{
            fontSize: "28px",
            lineHeight: 1.5,
            color: "#d0bfdf",
            textAlign: "center",
            maxWidth: "860px",
            fontFamily: "sans-serif",
          }}
        >
          Simpan cerita, harapan, dan doa untuk bab baru. Nyalakan langit malam
          dan baca kembali di kemudian hari.
        </div>
      </div>
    ),
    { ...size },
  );
}
