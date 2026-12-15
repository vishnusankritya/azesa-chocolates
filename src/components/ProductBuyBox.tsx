"use client";

import { useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { packPrice, packMrp, discountPercent } from "@/lib/catalog";
import AddToCartButton from "@/components/AddToCartButton";

/**
 * Client buy box for the product detail page.
 * Renders the admin-toggleable feature pack (packs, discount, highlights) and
 * keeps the live price in sync with the selected pack.
 */
export default function ProductBuyBox({ product }: { product: CatalogProduct }) {
  const packs = product.showPacks && product.packs?.length ? product.packs : [];
  const [selected, setSelected] = useState<string>("");
  const activePack = packs.find((p) => p.label === selected);
  const packForCart = packs.length ? (activePack?.label ?? packs[0].label) : undefined;

  const price = packs.length ? packPrice(product, packForCart) : product.price;
  const mrp = packs.length ? packMrp(product, packForCart) : product.mrp;
  const pct = product.showDiscount ? discountPercent(price, mrp) : undefined;

  const highlights = product.showHighlights && product.highlights?.length ? product.highlights : [];
  const promo = product.showPromo && product.promoText ? product.promoText : "";

  return (
    <div className="flex flex-col justify-center">
      <p className="mb-3 font-heading text-sm font-black uppercase tracking-[0.15em] text-[#f47920]">
        {product.ingredient}
      </p>
      <h1 className="font-heading text-4xl font-black tracking-[-0.02em] text-brand-dark md:text-5xl">
        {product.name}
      </h1>
      <p className="mt-3 font-script text-2xl text-brand-orange">{product.tagline}</p>

      {/* Promo ribbon (admin toggle: showPromo) */}
      {promo && (
        <div className="mt-4 inline-flex self-start rounded-md border-y-2 border-dashed border-[#e03131] bg-brand-cream px-3 py-1.5">
          <p className="font-heading text-xs font-black uppercase tracking-wide text-brand-dark">{promo}</p>
        </div>
      )}

      {/* Price row with discount badge (admin toggle: showDiscount) */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="font-heading text-3xl font-black text-brand-dark">₹{price}</span>
        {mrp && mrp > price && (
          <span className="font-heading text-lg font-semibold text-brand-dark/45 line-through">₹{mrp}</span>
        )}
        {pct !== undefined && (
          <span className="rounded-full border border-[#e03131] bg-[#ffe3e3] px-2.5 py-1 font-heading text-xs font-black uppercase tracking-wide text-[#c92a2a]">
            {pct}% off
          </span>
        )}
      </div>

      {/* Pack selector (admin toggle: showPacks) */}
      {packs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {packs.map((p) => {
            const isActive = (activePack?.label ?? packs[0].label) === p.label;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelected(p.label)}
                className={`relative cursor-pointer rounded-xl border-2 px-4 py-2 font-heading text-sm font-black uppercase tracking-wide transition-colors ${
                  isActive
                    ? "border-brand-dark bg-brand-dark text-brand-cream"
                    : "border-brand-dark/25 bg-white text-brand-dark hover:border-brand-dark"
                }`}
              >
                {p.label}
                <span className="ml-2 font-heading text-xs font-black opacity-70">₹{p.price}</span>
                {p.badge && (
                  <span className="absolute -right-2 -top-2.5 rounded bg-brand-yellow px-1.5 py-px font-heading text-[9px] font-black uppercase tracking-wide text-brand-dark shadow-[1px_1px_0_0_#1c1109]">
                    {p.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Highlights (admin toggle: showHighlights) */}
      {highlights.length > 0 && (
        <ul className="mt-4 space-y-1">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm font-semibold text-brand-dark/75">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-brand-orange" aria-hidden>
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.3L6.5 12l1.4-1.4 2.9 2.9 5.3-5.3L17.5 9l-6.7 7.3z" />
              </svg>
              {h}
            </li>
          ))}
        </ul>
      )}

      <div className="my-6 h-px bg-brand-dark/15" />

      <p className="max-w-md text-brand-dark/70">
        Every {product.name.toLowerCase()} is handcrafted in small batches in Katihar,
        Bihar — real {product.ingredient?.toLowerCase() ?? "chocolate"}, no palm oil, no
        artificial colours.
      </p>

      {product.description && (
        <p className="mt-4 max-w-md text-brand-dark/70">{product.description}</p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <AddToCartButton
          id={product.id}
          label="Add to Cart"
          availability={product.availability}
          pack={packForCart}
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {["No Palm Oil", "No Artificial Colours", "Made in India"].map((b) => (
            <span key={b} className="flex items-center gap-1.5 text-sm font-bold text-brand-dark/55">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}