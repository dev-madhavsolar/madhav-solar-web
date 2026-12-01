/**
 * The enquiry cart. There is no checkout: it gathers products so a visitor can send
 * them all in one WhatsApp message. It lives in this browser's localStorage, with no
 * account and nothing on the server, and stays out of Redux so public pages never
 * load it. No React here, so server code can import the types; the hooks are in
 * `use-cart.ts`.
 */

export const MAX_QUANTITY = 100000;
export const NOTE_LIMIT = 500;
/** Keeps the prefilled message to a length every WhatsApp client opens. */
export const MAX_CART_LINES = 25;

export interface CartProduct {
  slug: string;
  name: string;
  /** The price when it was added. The message calls the total an estimate. */
  price: number;
  imageUrl: string | null;
}

export interface CartLine extends CartProduct {
  /** One line per product and note, so two sizes of the same product stay apart. */
  key: string;
  quantity: number;
  note: string;
}

export interface CartState {
  lines: CartLine[];
  /** Sent once with the whole cart: city, timing, anything not about one product. */
  note: string;
}

const STORAGE_KEY = "madhav-enquiry-cart";
const EMPTY: CartState = { lines: [], note: "" };

let state: CartState = EMPTY;
let loaded = false;
// Not stored: a cart left open should not greet the visitor on their next page.
let open = false;
const listeners = new Set<() => void>();

export function clampQuantity(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(value)));
}

function normaliseNote(note: string) {
  return note.trim().replace(/\s+/g, " ").slice(0, NOTE_LIMIT);
}

function lineKey(slug: string, note: string) {
  return `${slug}\n${note.toLowerCase()}`;
}

/** Anything stored by an older version, or edited by hand, is dropped rather than trusted. */
function parse(raw: string | null): CartState {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return EMPTY;
    const { lines, note } = data as { lines?: unknown; note?: unknown };
    if (!Array.isArray(lines)) return EMPTY;

    const seen = new Set<string>();
    const valid: CartLine[] = [];
    for (const entry of lines) {
      if (!entry || typeof entry !== "object") continue;
      const line = entry as Record<string, unknown>;
      if (typeof line.slug !== "string" || !line.slug || typeof line.name !== "string") continue;
      if (typeof line.price !== "number" || !Number.isFinite(line.price) || line.price < 0) continue;
      if (typeof line.quantity !== "number") continue;

      const lineNote = typeof line.note === "string" ? normaliseNote(line.note) : "";
      const key = lineKey(line.slug, lineNote);
      if (seen.has(key)) continue;
      seen.add(key);

      valid.push({
        key,
        slug: line.slug,
        name: line.name,
        price: line.price,
        // Only this site's own media, so a stored value can never point the page elsewhere.
        imageUrl: typeof line.imageUrl === "string" && line.imageUrl.startsWith("/media/") ? line.imageUrl : null,
        quantity: clampQuantity(line.quantity),
        note: lineNote,
      });
      if (valid.length === MAX_CART_LINES) break;
    }

    return { lines: valid, note: typeof note === "string" ? note.slice(0, NOTE_LIMIT) : "" };
  } catch {
    return EMPTY;
  }
}

function read(): CartState {
  try {
    return parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage blocked (private browsing, a strict setting): the cart lasts for this page only.
    return EMPTY;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = read();
}

function commit(next: CartState) {
  state = next;
  try {
    if (next.lines.length || next.note) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Kept in memory for this page, as above.
  }
  emit();
}

// Another tab changed the cart, so this one shows the same.
function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  state = read();
  emit();
}

export function subscribeCart(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export function getCartSnapshot() {
  ensureLoaded();
  return state;
}

// The server and the first client render agree on an empty cart; the stored one follows.
export const getCartServerSnapshot = () => EMPTY;

export const isCartOpen = () => open;

export type AddResult = "added" | "increased" | "full";

/**
 * The same product with the same note adds to that line. A different note starts a
 * new line, since it usually names a different size.
 */
export function addToCart(product: CartProduct, quantity: number, note = ""): AddResult {
  ensureLoaded();
  const cleanNote = normaliseNote(note);
  const key = lineKey(product.slug, cleanNote);
  const existing = state.lines.find((line) => line.key === key);

  if (!existing && state.lines.length >= MAX_CART_LINES) return "full";

  // Every line of this product takes the name and price the page shows now.
  const refreshed = state.lines.map((line) =>
    line.slug === product.slug
      ? {
          ...line,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: line.key === key ? clampQuantity(line.quantity + quantity) : line.quantity,
        }
      : line,
  );

  commit({
    ...state,
    lines: existing
      ? refreshed
      : [...refreshed, { ...product, key, quantity: clampQuantity(quantity), note: cleanNote }],
  });
  return existing ? "increased" : "added";
}

export function setLineQuantity(key: string, quantity: number) {
  ensureLoaded();
  commit({
    ...state,
    lines: state.lines.map((line) => (line.key === key ? { ...line, quantity: clampQuantity(quantity) } : line)),
  });
}

export function removeLine(key: string) {
  ensureLoaded();
  commit({ ...state, lines: state.lines.filter((line) => line.key !== key) });
}

export function setCartNote(note: string) {
  ensureLoaded();
  commit({ ...state, note: note.slice(0, NOTE_LIMIT) });
}

export function clearCart() {
  commit(EMPTY);
}

/** Puts back a cart that was just cleared, for the undo. */
export function restoreCart(previous: CartState) {
  commit(previous);
}

export function openCart() {
  open = true;
  emit();
}

export function closeCart() {
  open = false;
  emit();
}

export function cartTotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
