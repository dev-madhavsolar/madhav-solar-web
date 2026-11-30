import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").origin;
const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4001");

const connectSources = [
  "'self'",
  apiOrigin,
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
  isDev ? "ws:" : null,
].filter(Boolean);

// Next.js inlines its own bootstrap scripts (and the GA snippet is inline), so
// script-src needs 'unsafe-inline'; every other source is pinned.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  // Blog posts may embed images hosted elsewhere.
  `img-src 'self' data: blob: https: ${apiOrigin}`,
  "font-src 'self' data:",
  `connect-src ${connectSources.join(" ")}`,
  // The contact page's map.
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
];

/**
 * The old site's URLs. Each is a permanent redirect to its exact new home, so the
 * rankings and links those pages earned carry over rather than ending in a 404.
 * Category pages and product slugs were kept, so most of the old catalogue needs
 * only "/details" dropped.
 */
const legacyRedirects = [
  { source: "/products/details/:slug", destination: "/products/:slug" },
  // The old listing paged as /products/2. A number is never a product slug.
  { source: "/products/:page(\\d+)", destination: "/products" },
  { source: "/products/category/:slug/:page(\\d+)", destination: "/products/category/:slug" },
  { source: "/home/categories", destination: "/products" },
  { source: "/home/about-us", destination: "/about-us" },
  { source: "/home/contact-us", destination: "/contact-us" },
  { source: "/home/faq", destination: "/faq" },
  { source: "/home/privacy-policy", destination: "/privacy-policy" },
  { source: "/home/terms-and-conditions", destination: "/terms-and-conditions" },
  { source: "/home/lang/:language", destination: "/" },
  { source: "/home", destination: "/" },
  // Old shop paths that no longer have an equivalent page.
  { source: "/cart", destination: "/products" },
  { source: "/my-account/:path*", destination: "/products" },
  // Short, typeable forms of the pages below.
  { source: "/robot", destination: "/solar-panel-cleaning-robot" },
  { source: "/about", destination: "/about-us" },
  { source: "/contact", destination: "/contact-us" },
  { source: "/terms", destination: "/terms-and-conditions" },
  { source: "/privacy", destination: "/privacy-policy" },
];

const nextConfig: NextConfig = {
  // Self-contained server bundle, deployed as an immutable release directory.
  output: "standalone",
  // "X-Powered-By: Next.js" tells visitors nothing and SEO checkers flag it.
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploaded images never change once stored, because a replacement gets a new name.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    localPatterns: [
      { pathname: "/media/**" },
      { pathname: "/images/**" },
      { pathname: "/_next/static/media/**" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // In the header as well as the page metadata, so it also covers the client-rendered
      // screens and any file under /admin.
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    return [
      // One host for search engines: www answers with a 301 to the apex.
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${siteUrl.hostname}` }],
        destination: `${siteUrl.origin}/:path*`,
        statusCode: 301,
      },
      ...legacyRedirects.map((redirect) => ({ ...redirect, statusCode: 301 })),
    ];
  },
};

export default nextConfig;
