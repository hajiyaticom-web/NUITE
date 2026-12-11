import { useSyncExternalStore } from "react";

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  color: string;
  size: string;
  price: number;
  image: string | null;
  quantity: number;
  maxStock: number;
};

const KEY = "nuite-cart-v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed as CartItem[];
  } catch {
    items = EMPTY;
  }
}

function commit(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: the cart still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  /** Adds a line, capped at the variant's stock. Returns the quantity now in the cart. */
  add(item: CartItem): number {
    load();
    const existing = items.find((i) => i.variantId === item.variantId);
    const quantity = Math.min((existing?.quantity ?? 0) + item.quantity, item.maxStock);
    commit(
      existing
        ? items.map((i) => (i.variantId === item.variantId ? { ...item, quantity } : i))
        : [...items, { ...item, quantity }],
    );
    return quantity;
  },
  setQuantity(variantId: string, quantity: number) {
    commit(
      items.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) }
          : i,
      ),
    );
  },
  remove(variantId: string) {
    commit(items.filter((i) => i.variantId !== variantId));
  },
  clear() {
    commit([]);
  },
};

export function useCart() {
  const list = useSyncExternalStore(
    subscribe,
    () => {
      load();
      return items;
    },
    () => EMPTY,
  );
  const count = list.reduce((n, i) => n + i.quantity, 0);
  const subtotal = list.reduce((n, i) => n + i.price * i.quantity, 0);
  return { items: list, count, subtotal };
}
