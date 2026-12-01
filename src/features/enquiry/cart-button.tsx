"use client";

import { ShoppingCartIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { openCart } from "./cart-store";
import { useCart, useCartOpen } from "./use-cart";

export function CartButton({ className }: { className?: string }) {
  const { lines } = useCart();
  const open = useCartOpen();
  const count = lines.length;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={count ? `Cart, ${count} ${count === 1 ? "product" : "products"}` : "Cart, empty"}
      className={cn(
        "relative flex size-11 items-center justify-center rounded-lg border border-border transition-colors hover:border-primary hover:text-primary",
        className,
      )}
    >
      <ShoppingCartIcon className="size-5" aria-hidden />
      {count ? (
        // Keyed on the count, so each addition replays the bump.
        <span
          key={count}
          aria-hidden
          className="tabular absolute -top-1.5 -right-1.5 flex h-5 min-w-5 animate-[cart-bump_360ms_var(--ease-out-soft)] items-center justify-center rounded-full bg-primary px-1 text-[0.7rem] font-bold text-primary-foreground"
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
