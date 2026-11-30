import type { Metadata } from "next";

import { PageBanner } from "@/components/marketing/page-banner";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: `The terms of use, orders, returns, warranty, shipping and refunds for ${siteConfig.name}.`,
  path: "/terms-and-conditions",
  imageEyebrow: "Legal",
});

const NAME = siteConfig.name;

export default function TermsPage() {
  return (
    <>
      <PageBanner
        crumbs={[{ name: "Terms & Conditions", path: "/terms-and-conditions" }]}
        title={
          <>
            <span className="text-outline">Terms</span> &amp; conditions
          </>
        }
        image={{ src: "/images/banner-terms.webp", width: 900, height: 565 }}
      />

      <article className="container-site prose prose-site max-w-4xl py-14 prose-headings:font-semibold sm:py-20">
        <h2>Acceptance of terms of usage</h2>
        <p>
          These Terms of Usage govern your access to and use of this site. By accessing or using this
          site you agree to be bound by these Terms of Usage and to any additional guidelines,
          restrictions or rules that may be posted in connection with specific sections or services of
          this site. All such additional posted guidelines, restrictions or rules are incorporated by
          reference into these Terms of Usage.
        </p>
        <p>
          {NAME} reserves the right to make changes to this site and to these Terms of Usage at any time
          without prior notice. You should review these Terms of Usage each time you access this site.
        </p>

        <h2>General</h2>
        <p>
          All terms and conditions and any transactions occurring online at this site or by phone are
          subject to the laws of Ahmedabad, India. {NAME} is not responsible for delay or damages
          resulting from machinery breakdown, acts of God, or other actions, both governmental and
          otherwise, including but not limited to war, riot, seizure and embargo. The buyer&apos;s order
          shall be deemed an acceptance of the seller&apos;s terms. The terms and conditions shall in all
          respects be governed by the jurisdiction of the courts of Ahmedabad, India.
        </p>

        <h2>Reservations</h2>
        <p>
          All orders are subject to acceptance by {NAME}. We reserve the right to reject any order at any
          time without recourse. We also reserve the right to change the price at any time, even after we
          receive the order.
        </p>

        <h2>Returns</h2>
        <p>
          Due to the nature of the product, no returns can be made once the order is processed and/or
          shipped. Any claims for defects, damages or shortages must be made in writing within two (2)
          business days after receipt of the merchandise. We will replace only those orders that were
          processed incorrectly. The replacement of the order will take place only after receipt of the
          returned merchandise. We will not replace the order if we determine that it was misused or
          mishandled by the buyer, or that part of the order was used by the buyer and part is being
          returned.
        </p>

        <h2>Credit card</h2>
        <p>
          If the buyer&apos;s credit card is declined, {NAME} will not process the buyer&apos;s order. In
          the event that {NAME} must commence legal action to enforce any terms of this agreement, the
          buyer agrees to pay reasonable legal fees and costs.
        </p>

        <h2>Warranty</h2>
        <p>
          {NAME} neither makes any explicit warranty nor implies or accepts any responsibility other than
          possible replacement of the products the buyer is buying. {NAME} may, but does not guarantee to,
          replace a defective product or credit the amount of the purchase price.
        </p>

        <h2>Shipping</h2>
        <p>
          We take 5–7 days to deliver domestic orders to your door, and 20–30 days for international
          orders. {NAME} will arrange shipping with a reputed carrier. {NAME} will not be responsible for
          delay in delivery, or loss of or damage to the order, while the order is with the shipping
          carrier.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          {NAME} will not be liable in contract or in tort (including negligence) to the customer for
          incidental or consequential damages arising out of or resulting from anybody&apos;s performance
          or non-performance of our obligations. {NAME} shall not be liable to anyone for any kind of
          financial losses, cost, expenses, damages and/or other economic damages. The buyer agrees not to
          hold {NAME} responsible for any and all loss, cost, expense and damages (including legal costs)
          on account of any and all manner of claims, demands, actions and proceedings that may be
          instituted against {NAME} and its affiliated company(s) on grounds alleging that the said work
          violates any copyrights, trademarks or service marks, or is scandalous, or invades any
          person&apos;s right to privacy or other personal rights.
        </p>

        <h2>Cancellations and refunds</h2>
        <p>
          {NAME} and its affiliated company will not refund any money for orders that were shipped, or
          that were cancelled after the order was processed.
        </p>
      </article>
    </>
  );
}
