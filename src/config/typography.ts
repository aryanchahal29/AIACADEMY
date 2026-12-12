import {
  Geist,
  Hanken_Grotesk,
  Instrument_Serif,
  Plus_Jakarta_Sans,
} from "next/font/google";

export type DisplayFontMode = "serif" | "sans";
export type UiFontName = "Plus Jakarta Sans" | "Hanken Grotesk" | "Geist";

/**
 * Central typography configuration.
 * - Swap `uiFont` between "Plus Jakarta Sans", "Hanken Grotesk", or "Geist".
 * - Swap `displayFont` between "serif" (Instrument Serif) and "sans" (UI font 600).
 */
export const TYPOGRAPHY_CONFIG = {
  displayFont: "serif" as DisplayFontMode,
  uiFont: "Plus Jakarta Sans" as UiFontName,
  fallbackStack: ["Geist", "system-ui", "sans-serif"] as const,
} as const;

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  fallback: ["Geist", "system-ui", "sans-serif"],
  preload: true,
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-ui",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  fallback: ["Geist", "system-ui", "sans-serif"],
  preload: false,
});

const geist = Geist({
  variable: "--font-ui",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
  fallback: ["system-ui", "sans-serif"],
  preload: false,
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const UI_FONT_MAP = {
  "Plus Jakarta Sans": plusJakartaSans,
  "Hanken Grotesk": hankenGrotesk,
  Geist: geist,
} as const;

export function getRootTypographyProps() {
  const activeUiFont = UI_FONT_MAP[TYPOGRAPHY_CONFIG.uiFont];
  const classNames =
    TYPOGRAPHY_CONFIG.displayFont === "serif"
      ? `${activeUiFont.variable} ${instrumentSerif.variable}`
      : activeUiFont.variable;

  return {
    displayFont: TYPOGRAPHY_CONFIG.displayFont,
    htmlClassName: `${classNames} antialiased`,
  };
}
