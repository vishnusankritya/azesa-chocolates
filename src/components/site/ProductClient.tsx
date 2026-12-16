"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import {
  BUNDLE_INSIDE,
  CAT_LABEL,
  IG_REVIEWS,
  INR,
  SITE,
  waLink,
  type SiteProduct,
} from "@/lib/site";
import { Media, PackArt, saveOf } from "@/components/site/PackArt";
import ProductCard from "@/components/site/ProductCard";

function insideLines(p: SiteProduct, all: SiteProduct[]) {
  const defs = BUNDLE_INSIDE[p.id];
  if (!defs) return [];
  const bySlug = new Map(all.map((x) => [x.id, x]));
  const out: { name: string; variant: string; price: number; meta: string }[] = [];
  for (const d of defs) {
    const comp = bySlug.get(d.slug);
    if (!comp) continue;
    const v = d.pack
      ? comp.variants.find((x) => x.pack === d.pack) ?? comp.variants[0]
      : comp.variants[0];
    out.push({ name: comp.name, variant: v.label, price: v.price, meta: comp.meta });
  }
  return out;
}

function reviewsFor(p: SiteProduct) {
  if (p.id === "kunafa-pinata") return [IG_REVIEWS[2], IG_REVIEWS[3]].filter(Boolean);
  if (p.cat === "cookies") return [IG_REVIEWS[0]].filter(Boolean);
  if (p.id === "mango") return [IG_REVIEWS[1]].filter(Boolean);
  return [];
}

export default function ProductClient({
  product,
  all,
}: {
  product: SiteProduct;
  all: SiteProduct[];
}) {
  const { add } = useCart();
  const ui = useSiteUI();
  const router = useRouter();
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<"photo" | "art">(product.img ? "photo" : "art");

  const v = product.variants[Math.min(vi, product.variants.length - 1)];
  const onWish = ui.inWish(product.id);

  const related = useMemo(() => {
    const same = all.filter((x) => x.cat === product.cat && x.id !== product.id).slice(0, 4);
    if (same.length < 4) {
      const extra = all.filter((x) => x.cat !== product.cat && !same.includes(x));
      return same.concat(extra.slice(0, 4 - same.length));
    }
    return same;
  }, [all, product.cat, product.id]);

  const inside = insideLines(product, all);
  const insideTotal = inside.reduce((s, c) => s + c.price, 0);
  const bundleSave = insideTotal - product.variants[0].price;
  const contents = inside.length ? [] : product.contents ?? [];

  const reviews = reviewsFor(product);

  const addToCart = () => {
    add(product.id, qty, v.pack);
    ui.toast(`Added to cart — ${product.name} ∞`);
  };

  return (
    <>
      <section>
        <div className="wrap">
          <p className="crumb">
            <Link href="/">Home</Link> ∞ <Link href="/shop">Shop</Link> ∞{" "}
            <Link href={`/${product.cat}`}>{CAT_LABEL[product.cat]}</Link> ∞ {product.name}
          </p>
          <div className="pdp">
            <div>
              <div className="pdp-main" id="pdpMain">
                {view === "photo" && product.img ? <Media p={product} /> : <PackArt p={product} />}
              </div>
              <div className="pdp-thumbs">
                {product.img && (
                  <button
                    className="pdp-thumb"
                    type="button"
                    aria-pressed={view === "photo"}
                    aria-label="Product photo"
                    onClick={() => setView("photo")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.img} alt="" />
                  </button>
                )}
                <button
                  className="pdp-thumb"
                  type="button"
                  aria-pressed={view === "art"}
                  aria-label="Packaging artwork"
                  onClick={() => setView("art")}
                >
                  <PackArt p={product} note={false} />
                </button>
              </div>
              <p className="form-note" style={{ marginTop: ".7rem" }}>
                {product.img
                  ? "Real AZESA product photo. Artwork view shows the packaging-art placeholder style."
                  : "Designed packaging-art placeholder — real photography coming soon. Not a product photo."}
              </p>
            </div>

            <div>
              {product.badge ? (
                <span className="badge" style={{ position: "static" }}>
                  {product.badge}
                </span>
              ) : null}
              <h1 style={{ marginTop: ".7rem" }}>{product.name}</h1>
              <p className="lede">{product.desc}</p>
              <ul
                style={{
                  lineHeight: 2,
                  color: "var(--muted)",
                  paddingLeft: "1.1rem",
                  margin: "1.1rem 0",
                  listStyle: "disc",
                }}
              >
                {product.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>

              {inside.length > 0 && (
                <>
                  <p style={{ fontWeight: 800, margin: ".4rem 0 .5rem" }}>
                    What&apos;s inside — {INR(insideTotal)} ke components
                  </p>
                  <ul className="comp-list">
                    {inside.map((c) => (
                      <li key={`${c.name}-${c.variant}`}>
                        <span>
                          {c.name} <small>({c.variant})</small>
                          <span className="c-tbc">{c.meta}</span>
                        </span>
                        <span className="c-price">{INR(c.price)}</span>
                      </li>
                    ))}
                    <li>
                      <span>
                        <b>Bundle total</b>
                        <span className="c-tbc">
                          {bundleSave > 0
                            ? `Singles se ${INR(bundleSave)} ki pack bachat included`
                            : "Components ka seedha total — koi invented discount nahi"}
                        </span>
                      </span>
                      <span className="c-price">{INR(product.variants[0].price)}</span>
                    </li>
                  </ul>
                </>
              )}

              {contents.length > 0 && (
                <>
                  <p style={{ fontWeight: 800, margin: ".4rem 0 .5rem" }}>What&apos;s inside</p>
                  <ul className="comp-list">
                    {contents.map((c) => (
                      <li key={c}>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <p style={{ fontWeight: 800, margin: "1rem 0 .5rem" }}>Choose your option</p>
              <div className="variants" style={{ margin: "0 0 1rem" }}>
                {product.variants.map((vr, i) => (
                  <button
                    key={vr.label}
                    className="variant"
                    type="button"
                    aria-pressed={vi === i}
                    onClick={() => setVi(i)}
                  >
                    {vr.label} · {INR(vr.price)}
                  </button>
                ))}
              </div>

              <div className="price-row">
                <span className="price">{INR(v.price)}</span>
                {saveOf(v.label) ? <span className="save-note">You save {saveOf(v.label)} vs singles</span> : null}
              </div>
              <p className="form-note">
                {product.meta || ""} · Available now · Handcrafted in Katihar, Bihar
              </p>

              <div className="qty-row">
                <span style={{ fontWeight: 800 }}>Quantity</span>
                <span className="qty">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(99, q + 1))}
                  >
                    +
                  </button>
                </span>
              </div>

              <div className="pdp-actions">
                {product.soldOut ? (
                  <button className="btn btn-dark" type="button" disabled>
                    Sold out
                  </button>
                ) : (
                  <>
                    <button className="btn btn-dark" type="button" onClick={addToCart}>
                      Add to Cart
                    </button>
                    <button
                      className="btn btn-red"
                      type="button"
                      onClick={() => {
                        add(product.id, qty, v.pack);
                        router.push("/cart");
                      }}
                    >
                      Buy Now
                    </button>
                  </>
                )}
                <button
                  className={`wish-btn${onWish ? " on" : ""}`}
                  type="button"
                  aria-label={`Toggle wishlist for ${product.name}`}
                  aria-pressed={onWish}
                  onClick={() => {
                    ui.toggleWish(product.id);
                    ui.toast(onWish ? "Removed from wishlist" : `Saved to wishlist — ${product.name} ∞`);
                  }}
                >
                  {onWish ? "♥" : "♡"}
                </button>
              </div>

              <div className="pdp-trust" aria-label="Buying with confidence">
                <span>FSSAI Lic. {SITE.fssai}</span>
                <span>₹500+ FREE delivery · Katihar same-day · bahar 7–9 din</span>
                <span>Handcrafted since {SITE.founded}</span>
                <a
                  href={waLink(`Hi AZESA! Mujhe ${product.name} ke baare mein poochna hai.`)}
                  target="_blank"
                  rel="noopener"
                  style={{
                    border: "1.5px solid #128c4a",
                    background: "#e9f9ef",
                    borderRadius: 999,
                    padding: ".45rem .85rem",
                    fontSize: ".78rem",
                    fontWeight: 800,
                    color: "#0d6e3a",
                    textDecoration: "none",
                  }}
                >
                  WhatsApp par poochho ↗
                </a>
              </div>

              {reviews.map((r, i) => (
                <div className="pdp-review" key={i}>
                  <p className="ig-about">Logon ki zubani · {r.about}</p>
                  <blockquote>“{r.quote}”</blockquote>
                  <p>
                    <b>{r.who === "Instagram customer review" ? "Instagram review" : r.who}</b>
                    <a href={r.url} target="_blank" rel="noopener">
                      Watch the story ↗
                    </a>
                  </p>
                </div>
              ))}

              <div style={{ marginTop: "1.8rem" }}>
                <details open>
                  <summary>Ingredients</summary>
                  <p>
                    {product.meta
                      ? `${product.meta}. Full ingredient list confirms with your order — ask AZESA on WhatsApp for verified details.`
                      : "Ingredient list to be confirmed — we publish only verified details. Ask AZESA on WhatsApp/order confirmation for the full list."}
                  </p>
                </details>
                <details>
                  <summary>Allergens</summary>
                  <p>
                    Allergen information to be confirmed per product — please confirm with AZESA
                    before ordering if you have an allergy.
                  </p>
                </details>
                <details>
                  <summary>Storage &amp; shelf life</summary>
                  <p>
                    Keep cool, dry and sealed, away from direct sunlight. Exact shelf life confirms
                    with your order — we never print unverified dates.
                  </p>
                </details>
                <details>
                  <summary>Delivery</summary>
                  <p>
                    {SITE.shippingNote} Checkout par city/PIN daalte hi tumhara timeline dikh
                    jayega. AZESA has previously shipped via partners such as Cargowale and DTDC.
                  </p>
                </details>
                <details>
                  <summary>Reviews</summary>
                  <p>
                    No reviews yet — and we won&apos;t invent any. Tried it?{" "}
                    <a
                      className="guide-back"
                      href={waLink("Hi AZESA! I want to share my AZESA moment — my review:")}
                      target="_blank"
                      rel="noopener"
                    >
                      Share your AZESA moment
                    </a>
                  </p>
                </details>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "4rem" }}>
            <div className="sec-head">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2>
                  You may also <em>love</em>
                </h2>
              </div>
            </div>
            <div className="grid">
              {related.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Sticky add bar ───────────────────────────────────────────────── */}
      <div className="sticky-add">
        <div className="sa-info">
          <span
            style={{
              fontSize: ".78rem",
              fontWeight: 800,
              letterSpacing: ".08em",
              textTransform: "uppercase",
            }}
          >
            {product.name}
          </span>
          <span className="sa-var">{v.label}</span>
          <b>{INR(v.price)}</b>
        </div>
        {product.soldOut ? (
          <button className="btn btn-red" type="button" disabled>
            Sold out
          </button>
        ) : (
          <button
            className="btn btn-red"
            type="button"
            onClick={() => {
              add(product.id, qty, v.pack);
              ui.toast(`Added to cart — ${product.name} ∞`);
              ui.openCart();
            }}
          >
            Add to Cart
          </button>
        )}
      </div>
    </>
  );
}
