"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useProducts } from "@/lib/useProducts";
import { packPrice } from "@/lib/catalog";

export interface CartItem {
  id: string;
  qty: number;
  /** Optional pack label, e.g. "Pack of 5". Absent = the single-unit price. */
  pack?: string;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (id: string, qty?: number, pack?: string) => void;
  remove: (id: string, pack?: string) => void;
  setQty: (id: string, qty: number, pack?: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "azesa-cart";

/** Stable line key: one line per product+pack combination. */
export function cartKey(id: string, pack?: string) {
  return pack ? `${id}::${pack}` : id;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const catalog = useProducts();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch {
        // ignore corrupted storage
      }
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full / unavailable — cart just won't persist
    }
  }, [items, mounted]);

  const add = useCallback((id: string, qty = 1, pack?: string) => {
    const n = Math.max(1, Math.min(99, Math.floor(qty)));
    setItems((prev) => {
      const key = cartKey(id, pack);
      const found = prev.find((i) => cartKey(i.id, i.pack) === key);
      return found
        ? prev.map((i) =>
            cartKey(i.id, i.pack) === key ? { ...i, qty: Math.min(99, i.qty + n) } : i
          )
        : [...prev, pack ? { id, qty: n, pack } : { id, qty: n }];
    });
  }, []);

  const remove = useCallback((id: string, pack?: string) => {
    const key = cartKey(id, pack);
    setItems((prev) => prev.filter((i) => cartKey(i.id, i.pack) !== key));
  }, []);

  const setQty = useCallback((id: string, qty: number, pack?: string) => {
    const key = cartKey(id, pack);
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => cartKey(i.id, i.pack) !== key)
        : prev.map((i) => (cartKey(i.id, i.pack) === key ? { ...i, qty } : i))
    );
  }, []);

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, i) => {
        const product = catalog.find((p) => p.id === i.id);
        return sum + (product ? packPrice(product, i.pack) : 0) * i.qty;
      }, 0),
    [items, catalog]
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, count, subtotal, add, remove, setQty, clear }),
    [items, count, subtotal, add, remove, setQty, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}