// Runs after `next build`. The standalone server leaves out static assets for a CDN to
// serve; this one serves them itself, so they are merged in here. A plain `cp -r public
// .next/standalone/public` is not safe: the build may already have created that folder
// for a traced file, and the copy would then land in public/public.
import { cpSync, existsSync } from "node:fs";

const STANDALONE = ".next/standalone";

if (!existsSync(STANDALONE)) {
  throw new Error(`${STANDALONE} is missing. Check output: "standalone" in next.config.ts.`);
}

cpSync("public", `${STANDALONE}/public`, { recursive: true });
cpSync(".next/static", `${STANDALONE}/.next/static`, { recursive: true });

console.log("Standalone server is ready: node .next/standalone/server.js");
