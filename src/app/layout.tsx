import type { Metadata, Viewport } from "next";
import { ACADEMY_CONFIG } from "@/config/academy";
import { getRootTypographyProps } from "@/config/typography";
import "./globals.css";

const { displayFont, htmlClassName } = getRootTypographyProps();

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
      data-display-font={displayFont}
      className={htmlClassName}
    >
      <body className="relative min-h-screen font-sans selection:bg-[#D4FF3F] selection:text-[#0B0B0C]">
        {/* Skip to main content for keyboard and screen-reader users */}
        <a
          href="#main-content"
          className="type-ui-strong sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[#D4FF3F] focus:px-5 focus:py-2.5 focus:text-[#0B0B0C] focus:outline-[#0B0B0C]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
