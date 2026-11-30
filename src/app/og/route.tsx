import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { SITE_URL, siteConfig } from "@/config/site";
import { OG_IMAGE_SIZE } from "@/lib/seo";

// Fixed hex: the image renderer does not read CSS variables.
const BRAND = "#4aab3d";
const SUN = "#f28a1e";
const INK = "#0d120e";
const MUTED = "#586458";
const PAPER = "#ffffff";

const MAX_TITLE = 110;
const LOGO_WIDTH = 330;
const LOGO_HEIGHT = 100;

let logo: Promise<string | null> | undefined;

/**
 * Read from disk rather than fetched by URL: Next blocks the image renderer from
 * reaching local addresses, and a share card shouldn't depend on the site calling
 * itself. A missing file costs the card its logo, not the whole card.
 */
function loadLogo() {
  logo ??= readFile(join(process.cwd(), "public/images/logo-og.png"))
    .then((bytes) => `data:image/png;base64,${bytes.toString("base64")}`)
    .catch(() => null);
  return logo;
}

/** The card shown when a page is shared. The fallback for every page without its own photo. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawTitle = searchParams.get("title")?.trim() || siteConfig.tagline;
  const title = rawTitle.length > MAX_TITLE ? `${rawTitle.slice(0, MAX_TITLE - 1)}…` : rawTitle;
  const eyebrow = searchParams.get("eyebrow")?.trim().slice(0, 40);
  const host = new URL(SITE_URL).host;
  const logoSrc = await loadLogo();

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
          background: PAPER,
          backgroundImage:
            "radial-gradient(900px 480px at 100% 0%, rgba(74, 171, 61, 0.18), transparent 70%)",
          color: INK,
        }}
      >
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- rendered by the image renderer, not the browser
          <img src={logoSrc} alt="" width={LOGO_WIDTH} height={LOGO_HEIGHT} />
        ) : (
          <div style={{ fontSize: 40, fontWeight: 700 }}>{siteConfig.name}</div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {eyebrow && (
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                fontSize: 26,
                fontWeight: 700,
                background: BRAND,
                padding: "6px 18px",
                color: INK,
              }}
            >
              {eyebrow}
            </div>
          )}
          <div
            style={{
              fontSize: title.length > 60 ? 54 : 68,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              maxWidth: 1040,
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            color: MUTED,
            borderTop: `4px solid ${SUN}`,
            paddingTop: 22,
          }}
        >
          <div>{siteConfig.tagline}</div>
          <div>{host}</div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE,
  );
}
