import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";

import { SITE_URL, siteConfig } from "@/config/site";

import "./globals.css";

// Self-hosted by next/font: no render-blocking request to Google on first paint.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// The typeface of the company's banners, for headings.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: SITE_URL }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  // Numbers on the page are real tel: links; the browser shouldn't guess at others.
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: { card: "summary_large_image" },
  // Lets Search Console verify ownership without a DNS change; unset renders nothing.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${poppins.variable}`}>
      <head>
        {/* Reveal starts content hidden until JS runs; without JS it must still be readable. */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}.fill-bar{transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
