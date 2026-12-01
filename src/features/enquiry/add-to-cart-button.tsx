"use client";

import { useEffect, useState } from "react";
import { CheckIcon, ShoppingCartIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { addToCart, openCart, type CartProduct } from "./cart-store";

/**
 * One of a product, straight from a card. It sits above the card's link, so the rest
 * of the card still opens the product.
 */
export function AddToCartButton({ product, className }: { product: CartProduct; className?: string }) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  return (
    <button
      type="button"
      onClick={() => {
        // A full cart opens, so the visitor sees why nothing was added.
        if (addToCart(product, 1) === "full") openCart();
        else setAdded(true);
      }}
      aria-label={`Add ${product.name} to cart`}
      title="Add to cart"
      className={cn(
        "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-9",
        added
          ? "bg-primary text-primary-foreground"
          : "bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    >
      {added ? <CheckIcon className="size-4" aria-hidden /> : <ShoppingCartIcon className="size-4" aria-hidden />}
      <span className="sr-only" aria-live="polite">
        {added ? "Added to cart" : ""}
      </span>
    </button>
  );
}
