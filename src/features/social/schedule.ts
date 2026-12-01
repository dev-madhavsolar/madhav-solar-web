/**
 * Schedule times are chosen and shown in India time, wherever the admin's browser is,
 * so "10:00" means 10:00 in Rajkot. A datetime-local box has no time zone of its own.
 */
const IST_OFFSET = "+05:30";

/** Mirrors the API, which refuses a time sooner than this. */
export const MIN_SCHEDULE_LEAD_MS = 2 * 60_000;

const istParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** A moment as a datetime-local value, "2026-12-02T10:00", in India time. */
export function toIstInput(value: Date | string): string {
  const parts = Object.fromEntries(istParts.formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** A datetime-local value read as India time, or null when it isn't a full date and time. */
export function fromIstInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00${IST_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Tomorrow at 10:00 India time: a sensible first suggestion for a scheduled post. */
export function suggestedScheduleTime(): string {
  const tomorrow = toIstInput(new Date(Date.now() + 24 * 60 * 60_000));
  return `${tomorrow.slice(0, 10)}T10:00`;
}

/** Why a chosen time can't be used, in words for the field, or undefined if it can. */
export function scheduleProblem(value: string): string | undefined {
  const at = fromIstInput(value);
  if (!at) return "Choose a date and time.";
  if (at.getTime() - Date.now() < MIN_SCHEDULE_LEAD_MS) return "Choose a time at least 2 minutes from now.";
  if (at.getTime() - Date.now() > 366 * 24 * 60 * 60_000) return "Choose a time within the next year.";
  return undefined;
}
