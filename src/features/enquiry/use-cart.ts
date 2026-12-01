import { useSyncExternalStore } from "react";

import { getCartServerSnapshot, getCartSnapshot, isCartOpen, subscribeCart } from "./cart-store";

export function useCart() {
  return useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
}

export function useCartOpen() {
  return useSyncExternalStore(subscribeCart, isCartOpen, () => false);
}
