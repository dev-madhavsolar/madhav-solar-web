import { GoogleAnalytics } from "@/components/common/google-analytics";
import { JsonLd } from "@/components/common/json-ld";
import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { NotchClipDefs } from "@/components/marketing/motifs";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { CartDrawer } from "@/features/enquiry/cart-drawer";
import { GENERAL_ENQUIRY_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";
import { organizationSchema, websiteSchema } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The body's first element, so it is the first thing a keyboard reaches. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div aria-hidden className="scroll-progress" />
      <NotchClipDefs />
      <SiteHeader />
      {/* Focusable by script only, so following the skip link moves keyboard focus here too. */}
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <SiteFooter />
      <a
        href={whatsappUrl(GENERAL_ENQUIRY_MESSAGE)}
        target="_blank"
        rel="noopener"
        aria-label="Chat with us on WhatsApp"
        className="whatsapp-pulse fixed right-4 bottom-4 z-40 isolate flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lift transition-transform duration-base hover:scale-105 sm:right-6 sm:bottom-6"
      >
        <WhatsappIcon className="size-7" />
      </a>
      <CartDrawer />
      <RevealObserver />
      <JsonLd schema={organizationSchema()} />
      <JsonLd schema={websiteSchema()} />
      <GoogleAnalytics />
    </>
  );
}
