"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SITE, deliveryFor } from "@/lib/site";

type SiteUIValue = {
  /** Toasts */
  toast: (msg: string) => void;
  /** Cart drawer */
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** AZESAMAN guide */
  guideOpen: boolean;
  openGuide: () => void;
  closeGuide: () => void;
  /** Wishlist (persisted in localStorage) */
  wishlist: Record<string, true>;
  toggleWish: (id: string) => void;
  inWish: (id: string) => boolean;
  /** Promo code (persisted) — the same code is validated server-side at checkout */
  promo: boolean;
  applyPromo: (code: string) => boolean;
  /** Totals helper shared by drawer + checkout page */
  totals: (subtotal: number) => {
    sub: number;
    discount: number;
    payable: number;
    delivery: number;
    total: number;
  };
  ready: boolean;
};

const SiteUIContext = createContext<SiteUIValue | null>(null);
const WISH_KEY = "azesa-wishlist";
const PROMO_KEY = "azesa-promo";

export function SiteUIProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [wishlist, setWishlist] = useState<Record<string, true>>({});
  const [promo, setPromo] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(WISH_KEY);
        if (raw) setWishlist(JSON.parse(raw));
        if (localStorage.getItem(PROMO_KEY) === SITE.promoCode) setPromo(true);
      } catch {
        /* ignore */
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
      if (promo) localStorage.setItem(PROMO_KEY, SITE.promoCode);
      else localStorage.removeItem(PROMO_KEY);
    } catch {
      /* ignore */
    }
  }, [wishlist, promo, ready]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const toggleWish = useCallback((id: string) => {
    setWishlist((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }, []);

  const applyPromo = useCallback(
    (code: string) => {
      const ok = code.trim().toUpperCase() === SITE.promoCode;
      setPromo(ok);
      toast(
        ok
          ? `${SITE.promoCode} applied — ${SITE.promoPct}% off ∞`
          : `That code didn't melt. Try ${SITE.promoCode}.`
      );
      return ok;
    },
    [toast]
  );

  const totals = useCallback(
    (subtotal: number) => {
      const discount = promo ? Math.round((subtotal * SITE.promoPct) / 100) : 0;
      const payable = Math.max(0, subtotal - discount);
      const delivery = deliveryFor(payable);
      return { sub: subtotal, discount, payable, delivery, total: payable + delivery };
    },
    [promo]
  );

  const value = useMemo<SiteUIValue>(
    () => ({
      toast,
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      guideOpen,
      openGuide: () => {
        setCartOpen(false);
        setGuideOpen(true);
      },
      closeGuide: () => setGuideOpen(false),
      wishlist,
      toggleWish,
      inWish: (id: string) => Boolean(wishlist[id]),
      promo,
      applyPromo,
      totals,
      ready,
    }),
    [toast, cartOpen, guideOpen, wishlist, toggleWish, promo, applyPromo, totals, ready]
  );

  return (
    <SiteUIContext.Provider value={value}>
      {children}
      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </SiteUIContext.Provider>
  );
}

export function useSiteUI(): SiteUIValue {
  const ctx = useContext(SiteUIContext);
  if (!ctx) throw new Error("useSiteUI must be used within SiteUIProvider");
  return ctx;
}
