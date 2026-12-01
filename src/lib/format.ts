const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatPrice(amount: number) {
  return rupees.format(amount);
}

const longDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatDate(value: string | Date) {
  return longDate.format(new Date(value));
}

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** "2 Dec 2026, 10:00 am", in India time. */
export function formatDateTime(value: string | Date) {
  return dateTime.format(new Date(value));
}

/** At an average reading pace of about 220 words a minute. */
export function readingMinutes(markdown: string) {
  return Math.max(1, Math.round(markdown.trim().split(/\s+/).length / 220));
}

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
