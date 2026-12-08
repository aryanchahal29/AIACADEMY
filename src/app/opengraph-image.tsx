import { ImageResponse } from "next/og";
import { ACADEMY_CONFIG } from "@/config/academy";

export const alt = `${ACADEMY_CONFIG.brand.fullName} — ${ACADEMY_CONFIG.brand.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0B0B0C",
          color: "#F3EFE6",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(243,239,230,0.16)",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
            <span style={{ fontSize: "34px", fontWeight: 600, letterSpacing: "-0.02em" }}>
              {ACADEMY_CONFIG.brand.name}
            </span>
            <span
              style={{
                fontSize: "14px",
                letterSpacing: "0.22em",
                color: "#D4FF3F",
                fontFamily: "monospace",
              }}
            >
              {ACADEMY_CONFIG.brand.subname}
            </span>
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              background: "#D4FF3F",
              color: "#0B0B0C",
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "0.08em",
            }}
          >
            01 ESSENTIALS • 02 MASTERY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "88px",
              lineHeight: 0.96,
              letterSpacing: "-0.03em",
              fontFamily: "Georgia, serif",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Where power</span>
            <span style={{ fontStyle: "italic", color: "#F3EFE6" }}>
              meets intelligence.
            </span>
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#C9C5BA",
              maxWidth: "780px",
              lineHeight: 1.4,
            }}
          >
            {ACADEMY_CONFIG.hero.subheadline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(243,239,230,0.16)",
            paddingTop: "24px",
            fontSize: "16px",
            color: "#B5B1A6",
            fontFamily: "monospace",
          }}
        >
          <span>LEARN AI • BUILD AI • LEAD WITH AI</span>
          <span style={{ color: "#D4FF3F" }}>{ACADEMY_CONFIG.brand.domain}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
