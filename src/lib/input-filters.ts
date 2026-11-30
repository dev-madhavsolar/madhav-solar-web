import type * as React from "react";

/**
 * What a text box lets the user type. Anything else is dropped as it is typed
 * or pasted, so a pincode never takes a letter and a pasted "+91 98765 43210"
 * lands as "+919876543210". Forms still validate the whole value on submit:
 * a filter shapes characters, not length or structure.
 */
export type InputAllow =
  /** Pincodes, account numbers, HSN codes, counts. */
  | "digits"
  /** An optional leading + and up to 15 digits, the platform's phone rule. */
  | "phone"
  /** Digits and one point: amounts, percentages, weights. */
  | "decimal"
  /** Capital letters and digits: GSTIN, PAN, CIN, IFSC. */
  | "code"
  /** A person's or place's name: letters in any script, spaces and . , ' - & / ("M/s Sharma & Sons"), no digits. */
  | "name"
  /** Email addresses, sign-in names, links. */
  | "noSpaces"
  /** Mirrors `USERNAME_PATTERN`. */
  | "username"
  | ((value: string) => string);

export interface InputFilterOptions {
  /** With `allow="decimal"`: digits kept after the point. */
  decimals?: number;
  maxLength?: number;
}

// Built at runtime: the compile target predates Unicode property escapes.
const NOT_NAME = new RegExp("[^\\p{L}\\p{M} .,'&/-]", "gu");

const PHONE_DIGITS = 15;

const FILTERS: Record<
  Exclude<InputAllow, (value: string) => string>,
  (value: string, options: InputFilterOptions) => string
> = {
  digits: (value) => value.replace(/\D/g, ""),
  phone: (value) => {
    const digits = value.replace(/\D/g, "").slice(0, PHONE_DIGITS);
    return value.trimStart().startsWith("+") ? `+${digits}` : digits;
  },
  decimal: (value, { decimals }) => {
    const [whole, ...rest] = value.replace(/[^\d.]/g, "").split(".");
    if (rest.length === 0 || decimals === 0) return whole;
    const fraction = rest.join("");
    return `${whole}.${decimals === undefined ? fraction : fraction.slice(0, decimals)}`;
  },
  code: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
  name: (value) => value.replace(NOT_NAME, ""),
  noSpaces: (value) => value.replace(/\s/g, ""),
  username: (value) => value.replace(/[^A-Za-z0-9._-]/g, ""),
};

export function filterText(
  value: string,
  allow: InputAllow,
  options: InputFilterOptions = {},
): string {
  const filtered =
    typeof allow === "function" ? allow(value) : FILTERS[allow](value, options);
  return options.maxLength === undefined ? filtered : filtered.slice(0, options.maxLength);
}

/** Rewrites the box in place, keeping the caret where the user was typing. */
export function filterInputValue(
  input: HTMLInputElement,
  allow: InputAllow,
  options: InputFilterOptions,
) {
  const raw = input.value;
  const cleaned = filterText(raw, allow, options);
  if (cleaned === raw) return;

  // Null for types without a caret (email), where only the value can be set.
  const caret = input.selectionStart;
  input.value = cleaned;
  if (caret !== null) {
    const position = Math.min(
      filterText(raw.slice(0, caret), allow, options).length,
      cleaned.length,
    );
    input.setSelectionRange(position, position);
  }
}

/** The on-screen keyboard and capitalisation that suit each kind of box. */
export function inputDefaults(
  allow: InputAllow,
): Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "inputMode" | "autoCapitalize" | "spellCheck"
> {
  switch (allow) {
    case "digits":
      return { inputMode: "numeric", spellCheck: false };
    case "phone":
      return { inputMode: "tel", spellCheck: false };
    case "decimal":
      return { inputMode: "decimal", spellCheck: false };
    case "code":
      return { autoCapitalize: "characters", spellCheck: false };
    case "name":
      return { autoCapitalize: "words" };
    case "noSpaces":
    case "username":
      return { autoCapitalize: "none", spellCheck: false };
    default:
      return {};
  }
}
