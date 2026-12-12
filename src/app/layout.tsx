import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ACADEMY_CONFIG } from "@/config/academy";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0C" },
    { media: "(prefers-color-scheme: light)", color: "#F3EFE6" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(ACADEMY_CONFIG.brand.domain),
  title: ACADEMY_CONFIG.seo.title,
  description: ACADEMY_CONFIG.seo.description,
  keywords: [...ACADEMY_CONFIG.seo.keywords],
  openGraph: {
    type: "website",
    title: ACADEMY_CONFIG.seo.title,
    description: ACADEMY_CONFIG.seo.description,
    siteName: ACADEMY_CONFIG.brand.fullName,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: ACADEMY_CONFIG.seo.title,
    description: ACADEMY_CONFIG.seo.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <body className="relative min-h-screen font-sans selection:bg-[#D4FF3F] selection:text-[#0B0B0C]">
        {/* Skip to main content for keyboard and screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[#D4FF3F] focus:px-5 focus:py-2.5 focus:text-[15px] focus:font-medium focus:text-[#0B0B0C] focus:outline-[#0B0B0C]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
