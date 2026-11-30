import type { Metadata } from "next";

import { SITE_URL, fullAddress, siteConfig, socialLinks } from "@/config/site";
import type { BlogPost, GalleryItem, Product } from "@/lib/api/types";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const LOGO_URL = `${SITE_URL}/images/logo-square.png`;

/** Search results cut descriptions at about this length. */
const DESCRIPTION_LIMIT = 158;
/** And titles at about this one, so a long name keeps its words over the brand suffix. */
const TITLE_LIMIT = 65;

/** A path from the API or an already absolute URL, as the absolute URL crawlers need. */
export function absoluteUrl(path: string) {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

export function trimDescription(text: string, limit = DESCRIPTION_LIMIT) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function ogImageUrl(title: string, eyebrow?: string) {
  const params = new URLSearchParams({ title });
  if (eyebrow) params.set("eyebrow", eyebrow);
  return `/og?${params.toString()}`;
}

type PageMetaInput = {
  title: string;
  description: string;
  /** Route path beginning with "/": drives both the canonical and the OG url. */
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Overrides the generated title card, e.g. with a product photo. */
  image?: string;
  imageAlt?: string;
  /** Small label above the title on the generated card. */
  imageEyebrow?: string;
  /** Title already includes the brand, so the layout's template must not add it again. */
  absoluteTitle?: boolean;
  /** Keeps the page out of search results while still letting links be followed. */
  noIndex?: boolean;
};

/**
 * The only place page metadata is assembled. Going through one helper is what
 * guarantees every route ends up with a canonical, an OG image and a matching
 * Twitter card, the things that otherwise go missing one page at a time.
 */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
  image,
  imageAlt,
  imageEyebrow,
  absoluteTitle = false,
  noIndex = false,
}: PageMetaInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const branded = `${title} | ${siteConfig.shortName}`;
  const isAbsolute = absoluteTitle || branded.length > TITLE_LIMIT;
  const fullTitle = isAbsolute ? title : branded;
  const trimmed = trimDescription(description);
  const ogImage = image
    ? { url: absoluteUrl(image), alt: imageAlt ?? title }
    : { url: ogImageUrl(title, imageEyebrow), ...OG_IMAGE_SIZE, alt: title };

  return {
    title: isAbsolute ? { absolute: title } : title,
    description: trimmed,
    keywords,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description: trimmed,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      publishedTime,
      modifiedTime,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: trimmed,
      images: [ogImage],
    },
  };
}

/** The business itself: a manufacturer customers can also visit, so it is both. */
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: SITE_URL,
    logo: LOGO_URL,
    image: LOGO_URL,
    description: siteConfig.description,
    foundingDate: String(siteConfig.foundingYear),
    email: siteConfig.email,
    telephone: siteConfig.phones[0].tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    geo: { "@type": "GeoCoordinates", ...siteConfig.geo },
    hasMap: siteConfig.mapUrl,
    areaServed: { "@type": "Country", name: siteConfig.address.countryName },
    sameAs: socialLinks.map((link) => link.href),
    contactPoint: siteConfig.phones.map((phone) => ({
      "@type": "ContactPoint",
      contactType: phone.label === "Sales" ? "sales" : "customer support",
      telephone: phone.tel,
      email: siteConfig.email,
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    })),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: siteConfig.name,
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": ORGANIZATION_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/products?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function productSchema(product: Product) {
  const url = `${SITE_URL}/products/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    description: product.shortDescription || product.name,
    image: product.images.map((image) => absoluteUrl(image.url)),
    category: product.category.name,
    brand: { "@type": "Brand", name: siteConfig.shortName },
    manufacturer: { "@id": ORGANIZATION_ID },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: product.price.toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": ORGANIZATION_ID },
      // As stated in the Returns section of the Terms & Conditions.
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
    },
  };
}

export function productListSchema(input: { name: string; path: string; products: Product[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    url: `${SITE_URL}${input.path}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: input.products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/products/${product.slug}`,
        name: product.name,
      })),
    },
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

export function articleSchema(post: BlogPost) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    image: post.cover ? absoluteUrl(post.cover.url) : `${SITE_URL}${ogImageUrl(post.title, "Blog")}`,
    keywords: post.tags.join(", ") || undefined,
    // Posts signed with the brand name are company posts; any other byline is a person.
    author:
      post.author === siteConfig.name
        ? { "@id": ORGANIZATION_ID }
        : { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: LOGO_URL },
    },
    mainEntityOfPage: url,
  };
}

export function galleryImagesSchema(items: GalleryItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: `Installations by ${siteConfig.name}`,
    url: `${SITE_URL}/gallery`,
    image: items.map((item) => ({
      "@type": "ImageObject",
      contentUrl: absoluteUrl(item.image.url),
      name: item.title,
      description: item.image.alt,
      width: item.image.width,
      height: item.image.height,
      creditText: siteConfig.name,
      copyrightNotice: siteConfig.name,
    })),
  };
}

export function contactPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${SITE_URL}/contact-us`,
    name: `Contact ${siteConfig.name}`,
    about: { "@id": ORGANIZATION_ID },
    description: `Call, WhatsApp or visit ${siteConfig.name} at ${fullAddress}.`,
  };
}

export function aboutPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${SITE_URL}/about-us`,
    name: `About ${siteConfig.name}`,
    about: { "@id": ORGANIZATION_ID },
  };
}
