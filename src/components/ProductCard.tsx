"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { CatalogProduct } from "@/lib/catalog";
import { packPrice, packMrp, discountPercent } from "@/lib/catalog";
import AddToCartButton from "@/components/AddToCartButton";

export default function ProductCard({ product }: { product: CatalogProduct }) {
  // Admin-toggleable feature pack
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
    <div className="group flex flex-col rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] p-2.5 transition-transform duration-200 hover:scale-[1.04] hover:shadow-[5px_5px_0_0_#1c1109]">
      <Link href={`/shop/${product.id}`} className="flex flex-col">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center"
              style={{ backgroundColor: product.accentColor + "20" }}
            >
              <div
                className="flex items-center justify-center rounded-xl"
                style={{ backgroundColor: product.accentColor, width: 92, height: 92 }}
              >
                <span className="px-2 text-center font-heading text-sm text-white">Azesa</span>
              </div>
            </div>
          )}
          {product.availability && product.availability !== "available" && (
            <span className="absolute left-2 top-2 rounded-full border-2 border-brand-dark bg-brand-dark px-2.5 py-1 font-heading text-[10px] font-black uppercase tracking-wide text-brand-cream">
              {product.availability === "out_of_stock" ? "Out of stock" : "Coming soon"}
            </span>
          )}
        </div>

        <div className="mt-3 border-t border-brand-dark/15 pb-1 pt-3">
          <p className="font-heading text-center text-sm font-black leading-tight text-brand-dark md:text-base">
            {product.name}
          </p>
        </div>
      </Link>

      {/* Promo ribbon (admin toggle: showPromo) */}
      {promo && (
        <div className="mb-2 rounded-md border-y-2 border-dashed border-[#e03131] bg-brand-cream px-2 py-1">
          <p className="text-center font-heading text-[10px] font-black uppercase leading-tight tracking-wide text-brand-dark">
            {promo}
          </p>
        </div>
      )}

      {/* Highlights (admin toggle: showHighlights) */}
      {highlights.length > 0 && (
        <ul className="mb-2 space-y-0.5 px-1">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-dark/75">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-brand-orange" aria-hidden>
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.3L6.5 12l1.4-1.4 2.9 2.9 5.3-5.3L17.5 9l-6.7 7.3z" />
              </svg>
              {h}
            </li>
          ))}
        </ul>
      )}

      {/* Price row with discount badge (admin toggle: showDiscount) */}
      <div className="flex items-center justify-center gap-2">
        <span className="font-heading text-sm font-semibold text-brand-dark/65">₹{price}</span>
        {mrp && mrp > price && (
          <span className="text-xs font-semibold text-brand-dark/45 line-through">₹{mrp}</span>
        )}
        {pct !== undefined && (
          <span className="rounded-full border border-[#e03131] bg-[#ffe3e3] px-1.5 py-0.5 font-heading text-[9px] font-black uppercase tracking-wide text-[#c92a2a]">
            {pct}% off
          </span>
        )}
      </div>

      {/* Pack selector (admin toggle: showPacks) */}
      {packs.length > 0 && (
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {packs.map((p) => {
            const isActive = (activePack?.label ?? packs[0].label) === p.label;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelected(p.label)}
                className={`relative cursor-pointer rounded-lg border-2 px-2 py-1 font-heading text-[10px] font-black uppercase leading-none tracking-wide transition-colors ${
                  isActive
                    ? "border-brand-dark bg-brand-dark text-brand-cream"
                    : "border-brand-dark/25 bg-white text-brand-dark hover:border-brand-dark"
                }`}
              >
                {p.label}
                {p.badge && (
                  <span className="absolute -right-1.5 -top-2 rounded bg-brand-yellow px-1 py-px font-heading text-[8px] font-black uppercase tracking-wide text-brand-dark shadow-[1px_1px_0_0_#1c1109]">
                    {p.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-auto flex justify-center pt-2">
        <AddToCartButton
          id={product.id}
          label="Add to Cart"
          compact
          availability={product.availability}
          pack={packForCart}
        />
      </div>
    </div>
  );
}