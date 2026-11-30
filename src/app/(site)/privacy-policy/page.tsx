import type { Metadata } from "next";

import { PageBanner } from "@/components/marketing/page-banner";
import { fullAddress, siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} handles the information you share with us through this website and on WhatsApp.`,
  path: "/privacy-policy",
  imageEyebrow: "Legal",
});

export default function PrivacyPage() {
  return (
    <>
      <PageBanner
        crumbs={[{ name: "Privacy Policy", path: "/privacy-policy" }]}
        title={
          <>
            Privacy <span className="text-outline">policy</span>
          </>
        }
        image={{ src: "/images/banner-privacy.webp", width: 900, height: 595 }}
      />

      <article className="container-site prose prose-site max-w-4xl py-14 prose-headings:font-semibold sm:py-20">
        <p>
          This policy explains what information {siteConfig.name} receives when you use this website and
          how we use it. You can browse the whole site without giving us any personal information.
        </p>

        <h2>Information you choose to share</h2>
        <p>
          Our product enquiry and contact forms do not store anything on this website. When you submit
          one, your browser opens WhatsApp with your message written out, and nothing reaches us until you
          press send. We then receive what the message contains (such as your name, phone number, city and
          what you need) along with your WhatsApp number. We also receive whatever you choose to send us by
          phone or email.
        </p>

        <h2>How we use it</h2>
        <p>
          We use this information only to answer your enquiry, prepare quotes, process and deliver your
          orders, and provide support. We do not sell it, and we do not share it except where needed to
          fulfil your order, such as with a shipping carrier, or where the law requires it.
        </p>

        <h2>Services run by other companies</h2>
        <ul>
          <li>
            <strong>WhatsApp</strong> carries messages you send us, under its own terms and privacy policy.
          </li>
          <li>
            <strong>Google Maps</strong> shows the map on our contact page. Google may set cookies when the
            map loads.
          </li>
          <li>
            <strong>Google Analytics</strong> may be used to understand, in aggregate, how visitors use this
            site. It uses cookies, which you can block in your browser settings.
          </li>
        </ul>

        <h2>Website logs</h2>
        <p>
          Like most websites, our servers keep standard technical logs, such as IP address, browser type and
          the pages requested. We use them to keep the site secure and working properly.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask us at any time what information we hold about you, or ask us to correct or delete it,
          by contacting us using the details below. We keep enquiry and order records only as long as we need
          them for support and for our legal and accounting obligations.
        </p>

        <h2>Changes to this policy</h2>
        <p>If we change how we handle information, we will update this page.</p>

        <h2>Contact</h2>
        <p>
          {siteConfig.name}
          <br />
          {fullAddress}
          <br />
          Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <br />
          Phone: <a href={`tel:${siteConfig.phones[0].tel}`}>{siteConfig.phones[0].display}</a>
        </p>
      </article>
    </>
  );
}
