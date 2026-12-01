"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2Icon, ShoppingCartIcon } from "lucide-react";

import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { ctaVariants } from "@/components/marketing/cta-link";
import { formatPrice } from "@/lib/format";

import { MAX_CART_LINES, NOTE_LIMIT, addToCart, openCart, type AddResult } from "./cart-store";
import { QuantityStepper } from "./quantity-stepper";
import { useCart } from "./use-cart";
import { openWhatsapp, productEnquiryMessage, whatsappUrl } from "./whatsapp";

/**
 * Quantity and a note either go straight to WhatsApp for this one product, or into
 * the cart, which sends several products in one message.
 */
export function EnquiryForm({
  name,
  slug,
  price,
  imageUrl,
}: {
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
}) {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [lastAdd, setLastAdd] = useState<AddResult | null>(null);

  const { lines } = useCart();
  const inCart = lines.filter((line) => line.slug === slug).reduce((sum, line) => sum + line.quantity, 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    openWhatsapp(productEnquiryMessage({ name, slug, price, quantity, note }));
  }

  function add() {
    const result = addToCart({ slug, name, price, imageUrl }, quantity, note);
    setLastAdd(result);
    if (result !== "full") {
      // Ready for the next size of the same product.
      setQuantity(1);
      setNote("");
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl border border-border bg-muted p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quantity" className="text-sm font-semibold">
            Quantity
          </label>
          <QuantityStepper id="quantity" value={quantity} onChange={setQuantity} />
        </div>

        <div className="text-right" aria-live="polite">
          <p className="text-sm text-muted-foreground">Estimated total</p>
          <p className="tabular font-display text-2xl font-semibold">{formatPrice(price * quantity)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-semibold">
          Note <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={NOTE_LIMIT}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Size or radius you need, your city, or anything else we should know"
          className="w-full resize-y rounded-lg border border-input bg-white px-3 py-2.5 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <button type="button" onClick={add} className={ctaVariants({ variant: "outline", size: "lg", className: "w-full" })}>
          <ShoppingCartIcon />
          Add to cart
        </button>
        <button type="submit" className={ctaVariants({ variant: "whatsapp", size: "lg", className: "w-full" })}>
          <WhatsappIcon />
          Send enquiry on WhatsApp
        </button>
      </div>

      <div aria-live="polite" className="text-center text-sm">
        {lastAdd === "full" ? (
          <p className="text-destructive">
            Your cart holds up to {MAX_CART_LINES} products. Send it, or remove one, before adding more.{" "}
            <button type="button" onClick={openCart} className="font-semibold underline underline-offset-2">
              View cart
            </button>
          </p>
        ) : inCart ? (
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
            <CheckCircle2Icon className="size-4 text-primary" aria-hidden />
            <span>
              {lastAdd ? "Added. " : ""}
              {inCart} in your cart.
            </span>
            <button
              type="button"
              onClick={openCart}
              className="font-semibold text-primary underline underline-offset-2 hover:no-underline"
            >
              View cart
            </button>
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Send this product now, or add it to your cart and send several in one message.
          </p>
        )}
      </div>

      <noscript>
        <a href={whatsappUrl(`Hello, I would like to enquire about ${name}.`)} className="text-sm font-medium text-primary underline">
          Enquire about this product on WhatsApp
        </a>
      </noscript>
    </form>
  );
}
