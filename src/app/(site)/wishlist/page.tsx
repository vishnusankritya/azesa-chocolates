"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSiteUI } from "@/context/SiteUI";
import { useProducts } from "@/lib/useProducts";
import { toSiteProducts } from "@/lib/site";
import ProductCard from "@/components/site/ProductCard";

export default function WishlistPage() {
  const ui = useSiteUI();
  const catalog = useProducts();
  const all = useMemo(() => toSiteProducts(catalog), [catalog]);
  const list = all.filter((p) => ui.wishlist[p.id]);

  return (
    <section>
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <p className="eyebrow">Wishlist</p>
            <h1 style={{ fontSize: "clamp(2.4rem,5.4vw,4.1rem)" }}>
              Saved for <em>later</em>
            </h1>
          </div>
          <p className="lede">
            Dil wale flavours, ek jagah. AZESAMAN inhe yaad rakhega (is device par).
          </p>
        </div>
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="love-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/azesaman.png" alt="AZESAMAN" />
            <h3>Wishlist khaali hai</h3>
            <p>Kisi product par ♡ dabao, woh yahan aa jayega. Ya main suggest karu?</p>
            <p style={{ display: "flex", gap: ".7rem", justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-red" type="button" onClick={ui.openGuide}>
                AZESAMAN, suggest karo
              </button>
              <Link className="btn btn-dark" href="/shop">
                Shop everything
              </Link>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
