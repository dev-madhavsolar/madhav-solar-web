"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRightIcon, MailIcon, MapPinIcon, MenuIcon, PhoneIcon, XIcon } from "lucide-react";

import { mainNav, siteConfig } from "@/config/site";
import { CartButton } from "@/features/enquiry/cart-button";
import { GENERAL_ENQUIRY_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";
import { cn } from "@/lib/utils";

import { WhatsappIcon } from "./brand-icons";
import { CtaAnchor } from "./cta-link";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Tied to the path it was opened on, so following a link closes the menu by itself.
  const menuOpen = openOnPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenOnPath(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const primaryPhone = siteConfig.phones[0];

  return (
    <>
      <div className="hidden bg-ink text-xs text-on-ink-muted lg:block">
        <div className="container-site flex h-9 items-center justify-between gap-6">
          <p className="flex items-center gap-1.5">
            <MapPinIcon className="size-3.5 text-brand" aria-hidden />
            {siteConfig.address.city}, {siteConfig.address.region}, {siteConfig.address.countryName}
          </p>
          <div className="flex items-center gap-5">
            <a href={`tel:${primaryPhone.tel}`} className="flex items-center gap-1.5 transition-colors hover:text-brand">
              <PhoneIcon className="size-3.5" aria-hidden />
              {primaryPhone.display}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-1.5 transition-colors hover:text-brand">
              <MailIcon className="size-3.5" aria-hidden />
              {siteConfig.email}
            </a>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow duration-base",
          scrolled ? "border-transparent shadow-[0_6px_24px_-14px_rgb(16_24_16/0.3)]" : "border-border",
        )}
      >
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-4">
          <Link href="/" aria-label={`${siteConfig.name} home`} className="shrink-0">
            <Logo preload className="h-11 w-auto sm:h-12" />
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = !item.external && isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    {item.external ? (
                      <a
                        href={item.href}
                        className="group flex items-center gap-1 rounded-md px-3 py-2 text-[0.95rem] font-medium text-foreground transition-colors hover:text-primary"
                      >
                        {item.label}
                        <ArrowUpRightIcon
                          className="size-3.5 opacity-50 transition-transform duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          aria-hidden
                        />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex rounded-md px-3 py-2 text-[0.95rem] font-medium transition-colors hover:text-primary",
                          "after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:origin-left after:bg-brand after:transition-transform after:duration-base",
                          active ? "text-primary after:scale-x-100" : "text-foreground after:scale-x-0 hover:after:scale-x-100",
                        )}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <CartButton />
            <CtaAnchor
              href={whatsappUrl(GENERAL_ENQUIRY_MESSAGE)}
              target="_blank"
              rel="noopener"
              variant="whatsapp"
              className="hidden sm:inline-flex"
            >
              <WhatsappIcon />
              WhatsApp us
            </CtaAnchor>
            <button
              type="button"
              onClick={() => setOpenOnPath(menuOpen ? null : pathname)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex size-11 items-center justify-center rounded-lg border border-border transition-colors hover:border-primary hover:text-primary xl:hidden"
            >
              {menuOpen ? <XIcon className="size-5" aria-hidden /> : <MenuIcon className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <div
            className="absolute inset-0 animate-[fade-in_var(--motion-base)_var(--ease-out-soft)] bg-ink/50"
            onClick={() => setOpenOnPath(null)}
            aria-hidden
          />
          <nav
            id="mobile-menu"
            aria-label="Mobile"
            className="absolute inset-y-0 right-0 flex w-[min(21rem,88vw)] animate-[drawer-right-in_var(--motion-base)_var(--ease-out-soft)] flex-col overflow-y-auto bg-white p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <Logo className="h-10 w-auto" />
              <button
                type="button"
                onClick={() => setOpenOnPath(null)}
                aria-label="Close menu"
                className="flex size-10 items-center justify-center rounded-lg border border-border"
              >
                <XIcon className="size-5" aria-hidden />
              </button>
            </div>
            <ul className="flex flex-col">
              {mainNav.map((item) => (
                <li key={item.href} className="border-b border-border">
                  {item.external ? (
                    <a href={item.href} className="flex items-center justify-between py-3.5 font-medium">
                      {item.label}
                      <ArrowUpRightIcon className="size-4 text-muted-foreground" aria-hidden />
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => setOpenOnPath(null)}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className={cn("block py-3.5 font-medium", isActive(pathname, item.href) && "text-primary")}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-2 pt-6">
              <CtaAnchor href={whatsappUrl(GENERAL_ENQUIRY_MESSAGE)} target="_blank" rel="noopener" variant="whatsapp">
                <WhatsappIcon />
                WhatsApp us
              </CtaAnchor>
              <CtaAnchor href={`tel:${primaryPhone.tel}`} variant="outline">
                <PhoneIcon />
                {primaryPhone.display}
              </CtaAnchor>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
