import { ImageResponse } from "next/og";

export function renderMuseumOgImage({
  eyebrow,
  title,
  subtitle,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#faf8f5",
          color: "#141311",
          padding: "64px",
          border: "12px solid #e4ddd2",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#b45309",
            fontWeight: 700,
          }}
        >
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ fontSize: 26, color: "#5c574f", lineHeight: 1.35 }}>
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #e4ddd2",
            paddingTop: "20px",
            fontSize: 20,
            color: "#5c574f",
          }}
        >
          <span>History of Things</span>
          <span>{footer}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
