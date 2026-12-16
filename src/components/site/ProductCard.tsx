"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import { INR, type SiteProduct } from "@/lib/site";
import { Media, saveOf } from "@/components/site/PackArt";

export default function ProductCard({ p }: { p: SiteProduct }) {
  const { add } = useCart();
  const ui = useSiteUI();
  const router = useRouter();
  const [chosen, setChosen] = useState(0);
  const v = p.variants[Math.min(chosen, p.variants.length - 1)];
  const hasPacks = p.variants.length > 1;
  const on = ui.inWish(p.id);

  return (
    <article className={`card cardcat-${p.cat}${p.dbType === "bundle" ? " bundle-card" : ""}`}>
      <div style={{ position: "relative" }}>
        <button
          className="card-img"
          type="button"
          aria-label={`Open ${p.name}`}
          onClick={() => router.push(`/shop/${p.id}`)}
        >
          <Media p={p} />
          {p.soldOut ? (
            <span className="badge red">Sold out</span>
          ) : p.dbType === "bundle" && p.badge ? (
            <span className="badge">{p.badge}</span>
          ) : null}
        </button>
        <button
          className={`wish-btn${on ? " on" : ""}`}
          type="button"
          aria-label={`Toggle wishlist for ${p.name}`}
          aria-pressed={on}
          onClick={() => {
            ui.toggleWish(p.id);
            ui.toast(on ? "Removed from wishlist" : `Saved to wishlist — ${p.name} ∞`);
          }}
        >
          {on ? "♥" : "♡"}
        </button>
      </div>

      <div className="card-body">
        <h3>
          <Link href={`/shop/${p.id}`}>{p.name}</Link>
        </h3>
        <p className="meta">{p.meta.replace(/\s*·\s*(Weight to be confirmed|Weight TBC|Quantities TBC where marked)/i, "")}</p>
        <p className="desc">{p.desc}</p>

        {/* Always rendered: the slot keeps every card the same height whether
            or not this product has pack options. */}
        <div
          className="variants"
          role={hasPacks ? "group" : undefined}
          aria-label={hasPacks ? `Options for ${p.name}` : undefined}
          aria-hidden={hasPacks ? undefined : true}
        >
          {hasPacks &&
            p.variants.map((vr, i) => (
              <button
                key={vr.label}
                className="variant"
                type="button"
                aria-pressed={chosen === i}
                aria-label={`${p.name} — ${vr.label}, ${INR(vr.price)}`}
                onClick={() => setChosen(i)}
              >
                {vr.label} · {INR(vr.price)}
              </button>
            ))}
        </div>

        <div className="price-row">
          <span className="price">{INR(v.price)}</span>
          {saveOf(v.label) ? <span className="save-note">You save {saveOf(v.label)} vs singles</span> : null}
        </div>

        <div className="card-actions" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
          {p.soldOut ? (
            <button className="add" type="button" disabled>
              Sold out
            </button>
          ) : (
            <button
              className="add"
              type="button"
              aria-label={`Add ${p.name} to cart, ${INR(v.price)}`}
              onClick={() => {
                add(p.id, 1, v.pack);
                ui.toast(`Added to cart — ${p.name} ∞`);
              }}
            >
              Add to Cart · {INR(v.price)}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
