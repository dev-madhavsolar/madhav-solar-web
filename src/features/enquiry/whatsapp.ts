import { SITE_URL, siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/format";

/** Opens a chat with the business with the message already typed. */
export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export interface ProductEnquiry {
  name: string;
  slug: string;
  price: number;
  quantity: number;
  note?: string;
}

/** Stars make the labels bold in WhatsApp, so the team can scan an enquiry at a glance. */
export function productEnquiryMessage({ name, slug, price, quantity, note }: ProductEnquiry) {
  const lines = [
    `Hello ${siteConfig.name}, I would like to enquire about this product:`,
    "",
    `*Product:* ${name}`,
    `*Quantity:* ${quantity}`,
    `*Price:* ${formatPrice(price)} each`,
    `*Estimated total:* ${formatPrice(price * quantity)}`,
  ];

  const trimmedNote = note?.trim();
  if (trimmedNote) {
    lines.push(`*Note:* ${trimmedNote}`);
  }

  lines.push("", `*Link:* ${SITE_URL}/products/${slug}`);
  return lines.join("\n");
}

export function contactMessage(input: { name: string; phone: string; city?: string; message: string }) {
  const lines = [
    `Hello ${siteConfig.name}, I have an enquiry from your website.`,
    "",
    `*Name:* ${input.name.trim()}`,
    `*Phone:* ${input.phone.trim()}`,
  ];
  const city = input.city?.trim();
  if (city) lines.push(`*City:* ${city}`);
  lines.push(`*Message:* ${input.message.trim()}`);
  return lines.join("\n");
}

export const ROBOT_INTEREST_MESSAGE = `Hello ${siteConfig.name}, I am interested in your solar panel cleaning robot. Please let me know when it is available.`;

export const GENERAL_ENQUIRY_MESSAGE = `Hello ${siteConfig.name}, I would like to know more about your products.`;

/**
 * A new tab keeps the visitor's place on the site. A phone, or a browser that blocks
 * the tab, gets the same chat in this one.
 */
export function openWhatsapp(message: string) {
  const url = whatsappUrl(message);
  const opened = window.open(url, "_blank", "noopener");
  if (!opened) {
    window.location.assign(url);
  }
}
