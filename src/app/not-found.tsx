import Link from "next/link";

import { Logo } from "@/components/marketing/logo";
import { DotRow } from "@/components/marketing/motifs";
import { CtaLink } from "@/components/marketing/cta-link";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="container-site flex min-h-dvh flex-col items-center justify-center gap-5 py-16 text-center">
      <Link href="/" aria-label="Madhav Solar & Irrigation home">
        <Logo className="h-14 w-auto" />
      </Link>
      <DotRow className="text-brand" />
      <p className="font-display text-7xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-semibold">This page has moved or no longer exists</h1>
      <p className="max-w-md text-muted-foreground">
        The product or article you were looking for may have a new address. Our catalogue is the best place to pick up from.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <CtaLink href="/products">Browse products</CtaLink>
        <CtaLink href="/" variant="outline">Go to home</CtaLink>
      </div>
    </main>
  );
}
