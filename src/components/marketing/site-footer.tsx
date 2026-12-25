import Link from "next/link";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { footerLegalNav, fullAddress, mainNav, siteConfig, socialLinks } from "@/config/site";
import { getCategories } from "@/lib/api/public";

import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "./brand-icons";
import { Logo } from "./logo";
import { DotRow } from "./motifs";

const SOCIAL_ICONS = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  YouTube: YoutubeIcon,
  X: XIcon,
};

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 text-sm font-semibold tracking-wide text-on-ink">{children}</h2>;
}

const linkClass = "text-sm text-on-ink-muted transition-colors hover:text-brand";

export async function SiteFooter() {
  const categories = await getCategories();

  return (
    <footer className="bg-ink text-on-ink">
      <div className="container-site grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1.3fr]">
        <div className="flex flex-col gap-4">
          {/* The logo is drawn for light backgrounds, so it sits on its own white plate. */}
          <Link href="/" aria-label={`${siteConfig.name} home`} className="w-fit rounded-lg bg-white p-2.5">
            <Logo className="h-11 w-auto" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-on-ink-muted">
            A leading manufacturer and supplier of solar panel cleaning sprinklers, nozzles, clamps
            and automatic timer controllers, established in {siteConfig.address.city} in {siteConfig.foundingYear}.
          </p>
          <ul className="flex gap-2">
            {socialLinks.map((link) => {
              const Icon = SOCIAL_ICONS[link.label];
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="flex size-10 items-center justify-center rounded-lg border border-on-ink/15 text-on-ink-muted transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-label="Footer">
          <FooterHeading>Quick links</FooterHeading>
          <ul className="flex flex-col gap-2.5">
            {mainNav.map((item) => (
              <li key={item.href}>
                {item.external ? (
                  <a href={item.href} className={linkClass}>
                    {item.label}
                  </a>
                ) : (
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Product categories">
          <FooterHeading>Product categories</FooterHeading>
          <ul className="flex flex-col gap-2.5">
            {categories.slice(0, 8).map((category) => (
              <li key={category.id}>
                <Link href={`/products/category/${category.slug}`} className={linkClass}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <FooterHeading>Contact</FooterHeading>
          <address className="flex flex-col gap-3 text-sm not-italic">
            <a href={siteConfig.mapUrl} target="_blank" rel="noopener noreferrer" className={`flex gap-2.5 ${linkClass}`}>
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              {fullAddress}
            </a>
            {siteConfig.phones.map((phone) => (
              <a key={phone.tel} href={`tel:${phone.tel}`} className={`flex items-center gap-2.5 ${linkClass}`}>
                <PhoneIcon className="size-4 shrink-0 text-brand" aria-hidden />
                {phone.display}
              </a>
            ))}
            <a href={`mailto:${siteConfig.email}`} className={`flex items-center gap-2.5 break-all ${linkClass}`}>
              <MailIcon className="size-4 shrink-0 text-brand" aria-hidden />
              {siteConfig.email}
            </a>
          </address>
        </div>
      </div>

      <div className="border-t border-on-ink/10">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-5 text-xs text-on-ink-muted sm:flex-row">
          <div className="flex flex-col gap-1 text-center sm:text-left">
            <p>
              © {siteConfig.foundingYear}–{new Date().getFullYear()} {siteConfig.name}. All rights reserved.
            </p>
            <p>
              Developed by{" "}
              <a
                href={siteConfig.developer.url}
                target="_blank"
                rel="noopener"
                className="font-medium text-on-ink transition-colors hover:text-brand"
              >
                {siteConfig.developer.name}
              </a>
            </p>
          </div>
          <DotRow className="hidden text-brand/60 lg:inline-flex" />
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            {footerLegalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
