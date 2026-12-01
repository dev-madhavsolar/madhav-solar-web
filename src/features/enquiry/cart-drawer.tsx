"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2Icon, ImageOffIcon, ShoppingCartIcon, Trash2Icon, XIcon } from "lucide-react";

import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { CtaLink, ctaVariants } from "@/components/marketing/cta-link";
import { formatPrice } from "@/lib/format";

import {
  MAX_CART_LINES,
  NOTE_LIMIT,
  cartTotal,
  clearCart,
  closeCart,
  removeLine,
  restoreCart,
  setCartNote,
  setLineQuantity,
  type CartLine,
  type CartState,
} from "./cart-store";
import { QuantityStepper } from "./quantity-stepper";
import { useCart, useCartOpen } from "./use-cart";
import { cartEnquiryMessage, openWhatsapp } from "./whatsapp";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The cart, as a panel from the right. Rendered only while open. */
export function CartDrawer() {
  const open = useCartOpen();
  const pathname = usePathname();

  // Following a link, or the back button, leaves the cart closed on the next page.
  useEffect(() => {
    closeCart();
  }, [pathname]);

  return open ? <CartPanel /> : null;
}

function CartPanel() {
  const cart = useCart();
  const { lines, note } = cart;
  const panelRef = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const [cleared, setCleared] = useState<CartState | null>(null);

  useEffect(() => {
    const panel = panelRef.current;
    const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
        return;
      }
      // Tab cycles within the panel while it is open.
      if (event.key !== "Tab" || !panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };
  }, []);

  function send() {
    openWhatsapp(cartEnquiryMessage(lines, note));
    setSent(true);
  }

  function clear() {
    setCleared(cart);
    setSent(false);
    clearCart();
    // The button pressed is gone, so focus stays inside the panel rather than dropping to the page.
    panelRef.current?.focus();
  }

  function undoClear() {
    if (cleared) restoreCart(cleared);
    setCleared(null);
  }

  const count = lines.length;
  const quantity = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <div className="fixed inset-0 z-[70]">
      <div
        className="absolute inset-0 animate-[fade-in_var(--motion-base)_var(--ease-out-soft)] bg-ink/50"
        onClick={closeCart}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-[min(28rem,100vw)] animate-[drawer-right-in_var(--motion-base)_var(--ease-out-soft)] flex-col bg-white shadow-lift focus:outline-none"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 id="cart-title" className="text-lg font-semibold">
              Enquiry cart
            </h2>
            <p className="text-sm text-muted-foreground">
              {count
                ? `${count} ${count === 1 ? "product" : "products"}, ${quantity.toLocaleString("en-IN")} ${quantity === 1 ? "piece" : "pieces"}`
                : "Nothing added yet"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:border-primary hover:text-primary"
          >
            <XIcon className="size-5" aria-hidden />
          </button>
        </div>

        {count ? (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              {count >= MAX_CART_LINES ? (
                <p role="status" className="mt-4 rounded-lg bg-sun-soft px-3 py-2 text-sm">
                  Your cart is full at {MAX_CART_LINES} products. Send these first, then start another.
                </p>
              ) : null}

              <ul className="divide-y divide-border">
                {lines.map((line) => (
                  <CartLineRow key={line.key} line={line} />
                ))}
              </ul>

              <div className="flex flex-col gap-1.5 border-t border-border py-4">
                <label htmlFor="cart-note" className="text-sm font-semibold">
                  Note for the whole order <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <textarea
                  id="cart-note"
                  rows={2}
                  maxLength={NOTE_LIMIT}
                  value={note}
                  onChange={(event) => setCartNote(event.target.value)}
                  placeholder="Your city, when you need it, or anything else we should know"
                  className="w-full resize-y rounded-lg border border-input bg-white px-3 py-2.5 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={clear}
                className="mb-4 text-sm font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-destructive"
              >
                Clear cart
              </button>
            </div>

            <div className="flex flex-col gap-3 border-t border-border bg-muted px-5 py-4">
              <div aria-live="polite">
                {sent ? (
                  <div className="flex items-start gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm text-accent-foreground">
                    <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <p>
                      WhatsApp is open with your enquiry. Press send there and our team will reply. Done?{" "}
                      <button type="button" onClick={clear} className="font-semibold underline underline-offset-2">
                        Clear the cart
                      </button>
                    </p>
                  </div>
                ) : null}
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-muted-foreground">Estimated total</p>
                <p className="tabular font-display text-2xl font-semibold">{formatPrice(cartTotal(lines))}</p>
              </div>
              <button
                type="button"
                onClick={send}
                className={ctaVariants({ variant: "whatsapp", size: "lg", className: "w-full" })}
              >
                <WhatsappIcon />
                Send cart on WhatsApp
              </button>
              <p className="text-center text-xs text-muted-foreground">
                Opens WhatsApp with every product written out. Just press send.
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <ShoppingCartIcon className="size-7" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-semibold">Your cart is empty</p>
              <p className="text-sm text-muted-foreground">
                Add products, then send them all to us in one WhatsApp message.
              </p>
            </div>
            <CtaLink href="/products" onClick={closeCart}>
              Browse products
            </CtaLink>
            <p aria-live="polite" className="text-sm">
              {cleared ? (
                <>
                  Cart cleared.{" "}
                  <button type="button" onClick={undoClear} className="font-semibold text-primary underline underline-offset-2">
                    Undo
                  </button>
                </>
              ) : null}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function CartLineRow({ line }: { line: CartLine }) {
  return (
    <li className="flex gap-3 py-4">
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white text-muted-foreground">
        {line.imageUrl ? (
          // The name beside it says what it is.
          <Image src={line.imageUrl} alt="" width={64} height={64} sizes="64px" className="size-full object-contain p-1" />
        ) : (
          <ImageOffIcon className="size-5" aria-hidden />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/products/${line.slug}`}
              onClick={closeCart}
              className="line-clamp-2 text-sm leading-snug font-semibold transition-colors hover:text-primary"
            >
              {line.name}
            </Link>
            {line.note ? (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">Note: {line.note}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => removeLine(line.key)}
            aria-label={`Remove ${line.name} from cart`}
            className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
          >
            <Trash2Icon className="size-4" aria-hidden />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            value={line.quantity}
            onChange={(quantity) => setLineQuantity(line.key, quantity)}
            itemName={line.name}
          />
          <div className="text-right">
            <p className="tabular text-sm font-semibold">{formatPrice(line.price * line.quantity)}</p>
            <p className="tabular text-xs text-muted-foreground">{formatPrice(line.price)} each</p>
          </div>
        </div>
      </div>
    </li>
  );
}
