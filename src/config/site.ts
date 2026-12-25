export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4001").replace(/\/$/, "");

/**
 * Every contact detail on the site comes from here, so a change is one edit and the
 * name, address and phone stay identical everywhere, as local search expects.
 */
export const siteConfig = {
  name: "Madhav Solar & Irrigation",
  shortName: "Madhav Solar",
  legalName: "Madhav Solar & Irrigation",
  tagline: "Solar Panel Cleaning Systems & Equipment",
  description:
    "Manufacturer and supplier of solar panel cleaning sprinklers, nozzles, clamps and automatic timer controllers. Based in Rajkot, Gujarat, supplying across India since 2020.",
  foundingYear: 2020,
  locale: "en_IN",

  /** The number enquiries go to on WhatsApp, in international format without the "+". */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "918980009242",

  /** The same number as WhatsApp, by decision: it is the only one the business publishes. */
  phones: [{ display: "+91 89800 09242", tel: "+918980009242" }],
  email: "Sales@madhavsolarcleaning.com",

  address: {
    street:
      "Pipaliya Hall Main Road, Bolbala Road, near Rameshwar Chowk, opposite Sakhiya Enterprise",
    city: "Rajkot",
    region: "Gujarat",
    postalCode: "360002",
    country: "IN",
    countryName: "India",
  },
  geo: { latitude: 22.266684, longitude: 70.805141 },
  mapUrl:
    "https://maps.google.com/maps?ll=22.266684,70.805141&z=18&t=m&hl=en&gl=IN&mapclient=embed&cid=17299160932983155283",
  mapEmbedUrl: "https://www.google.com/maps?q=22.266684,70.805141&z=16&output=embed",

  /** The sister site where cleaning is sold as a service. */
  servicesUrl: "https://solarcleaning.in/",

  /** The company that built this site, credited in the footer. */
  developer: { name: "Madhav Technology", url: "https://madhavcrm.in" },
} as const;

export const fullAddress = `${siteConfig.address.street}, ${siteConfig.address.city} ${siteConfig.address.postalCode}, ${siteConfig.address.region}, ${siteConfig.address.countryName}`;

export const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/Madhavgroups/" },
  { label: "Instagram", href: "https://www.instagram.com/madhav_solar_irrigation/" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCwynYKrGU98aOisZWEbf8bw" },
  { label: "X", href: "https://twitter.com/SolarMadhav/" },
] as const;

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Services", href: siteConfig.servicesUrl, external: true },
  { label: "Robot", href: "/solar-panel-cleaning-robot" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
];

export const footerLegalNav: NavItem[] = [
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];
