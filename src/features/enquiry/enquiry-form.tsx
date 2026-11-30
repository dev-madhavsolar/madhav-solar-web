"use client";

import { useState, type FormEvent } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { ctaVariants } from "@/components/marketing/cta-link";
import { formatPrice } from "@/lib/format";

import { openWhatsapp, productEnquiryMessage, whatsappUrl } from "./whatsapp";

const MAX_QUANTITY = 100000;
const NOTE_LIMIT = 500;

/** Quantity and a note become a WhatsApp message to the sales team, ready to send. */
export function EnquiryForm({
  name,
  slug,
  price,
}: {
  name: string;
  slug: string;
  price: number;
}) {
  // Text while typing, so the box can be empty on the way to a new number.
  const [quantityText, setQuantityText] = useState("1");
  const [note, setNote] = useState("");

  const quantity = Math.min(MAX_QUANTITY, Math.max(1, Number.parseInt(quantityText, 10) || 1));

  function submit(event: FormEvent) {
    event.preventDefault();
    openWhatsapp(productEnquiryMessage({ name, slug, price, quantity, note }));
  }

  const stepClass =
    "flex size-11 items-center justify-center text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl border border-border bg-muted p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quantity" className="text-sm font-semibold">
            Quantity
          </label>
          <div className="flex w-fit items-center overflow-hidden rounded-lg border border-input bg-white">
            <button
              type="button"
              className={stepClass}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantityText(String(quantity - 1))}
            >
              <MinusIcon className="size-4" aria-hidden />
            </button>
            <input
              id="quantity"
              name="quantity"
              inputMode="numeric"
              autoComplete="off"
              value={quantityText}
              onChange={(event) => setQuantityText(event.target.value.replace(/\D/g, "").slice(0, 6))}
              onBlur={() => setQuantityText(String(quantity))}
              className="tabular h-11 w-16 border-x border-input bg-transparent text-center font-semibold focus-visible:outline-none"
            />
            <button
              type="button"
              className={stepClass}
              aria-label="Increase quantity"
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => setQuantityText(String(quantity + 1))}
            >
              <PlusIcon className="size-4" aria-hidden />
            </button>
          </div>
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

      <button type="submit" className={ctaVariants({ variant: "whatsapp", size: "lg", className: "w-full" })}>
        <WhatsappIcon />
        Send enquiry on WhatsApp
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Opens WhatsApp with your enquiry written out. Just press send and our team will reply.
      </p>

      <noscript>
        <a href={whatsappUrl(`Hello, I would like to enquire about ${name}.`)} className="text-sm font-medium text-primary underline">
          Enquire about this product on WhatsApp
        </a>
      </noscript>
    </form>
  );
}
