"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { MAX_QUANTITY, clampQuantity } from "./cart-store";

const SIZES = {
  md: { button: "size-11", input: "h-11 w-16" },
  sm: { button: "size-9", input: "h-9 w-12 text-sm" },
};

/**
 * Minus, a number box and plus. The box holds text while typing, so it can be empty
 * on the way to a new number; it settles on a valid quantity when it loses focus.
 */
export function QuantityStepper({
  value,
  onChange,
  id,
  itemName,
  size = "md",
  className,
}: {
  value: number;
  onChange: (quantity: number) => void;
  id?: string;
  /** Names the product in each control, for a list with several steppers. */
  itemName?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const [text, setText] = useState(String(value));
  const [shown, setShown] = useState(value);

  // A change from outside (another tab, a reset after adding) replaces what is typed.
  if (value !== shown) {
    setShown(value);
    setText(String(value));
  }

  function update(next: number) {
    const quantity = clampQuantity(next);
    setShown(quantity);
    setText(String(quantity));
    onChange(quantity);
  }

  const of = itemName ? ` of ${itemName}` : "";
  const sizes = SIZES[size];
  const stepClass = cn(
    sizes.button,
    "flex items-center justify-center text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
  );

  return (
    <div className={cn("flex w-fit items-center overflow-hidden rounded-lg border border-input bg-white", className)}>
      <button
        type="button"
        className={stepClass}
        aria-label={`Decrease quantity${of}`}
        disabled={value <= 1}
        onClick={() => update(value - 1)}
      >
        <MinusIcon className="size-4" aria-hidden />
      </button>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        aria-label={itemName ? `Quantity${of}` : undefined}
        value={text}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
          setText(digits);
          if (digits) {
            const quantity = clampQuantity(Number.parseInt(digits, 10));
            setShown(quantity);
            onChange(quantity);
          }
        }}
        onBlur={() => setText(String(value))}
        className={cn(
          sizes.input,
          "tabular border-x border-input bg-transparent text-center font-semibold focus-visible:outline-none",
        )}
      />
      <button
        type="button"
        className={stepClass}
        aria-label={`Increase quantity${of}`}
        disabled={value >= MAX_QUANTITY}
        onClick={() => update(value + 1)}
      >
        <PlusIcon className="size-4" aria-hidden />
      </button>
    </div>
  );
}
