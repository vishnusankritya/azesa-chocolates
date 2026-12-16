import Link from "next/link";
import { BAR_SLUGS, IG_REVIEWS, type SiteProduct } from "@/lib/site";
import { PackArt } from "@/components/site/PackArt";
import ProductCard from "@/components/site/ProductCard";
import Lab from "@/components/site/Lab";
import IgContext from "@/components/site/IgContext";

const HEADS: Record<
  "bars" | "pinatas" | "cookies",
  { cls: string; label: string; h1: React.ReactNode; sub: string }
> = {
  bars: {
    cls: "cat-bars",
    label: "Chocolate Bars",
    h1: (
      <>
        Small bars. <em>Infinite stories.</em>
      </>
    ),
    sub: "Seven bars, ₹180 each: Mango, Cookie & Cream, Cranberry and Coffee Espresso in dark chocolate; Thandai in white; Strawberry and Biscoff in milk.",
  },
  pinatas: {
    cls: "cat-pinatas",
    label: "Chocolate Pinatas",
    h1: (
      <>
        IT&apos;S NOT JUST CHOCOLATE. <em>IT&apos;S A WHOLE EXPERIENCE.</em>
      </>
    ),
    sub: "A chocolate shell cracked open to reveal surprises inside — from ₹100 a piece, with pack savings up to ₹150. Break into happiness.",
  },
  cookies: {
    cls: "cat-cookies",
    label: "Cookies",
    h1: (
      <>
        A little <em>crunch of joy.</em>
      </>
    ),
    sub: "Chocochip ₹150, Love Cookies made with ghee ₹160, Coffee Berry Gud with no added refined sugar ₹170, Makhana ₹180.",
  },
};

export default function CategoryView({
  cat,
  products,
}: {
  cat: "bars" | "pinatas" | "cookies";
  products: SiteProduct[];
}) {
  const head = HEADS[cat];
  const list = products.filter((p) => p.cat === cat);
  const byId = new Map(products.map((p) => [p.id, p]));
  const pano = BAR_SLUGS.map((id) => byId.get(id)).filter(Boolean) as SiteProduct[];

  return (
    <>
      <div className={`cat-hero ${head.cls}`}>
        <div className="wrap">
          <p className="crumb" style={{ color: "#e8d5ba" }}>
            <Link href="/">Home</Link> › <Link href="/shop">Shop</Link> › {head.label}
          </p>
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            {head.label}
          </p>
          <h1>{head.h1}</h1>
          <p>{head.sub}</p>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="grid grid3">
            {list.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      {cat === "bars" && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="pano">
              {pano.map((p) => (
                <Link href={`/shop/${p.id}`} aria-label={p.name} key={p.id}>
                  <PackArt p={p} note={false} />
                </Link>
              ))}
            </div>
            <p className="form-note" style={{ marginTop: ".9rem", textAlign: "center" }}>
              Seven bars at ₹180 each. Tap a bar to open it — more flavours are brewing in the
              AZESA Lab below.
            </p>
          </div>
        </section>
      )}

      {cat === "pinatas" && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <p className="eyebrow">How to enjoy</p>
            <h2>
              Break. Reveal. <em>Devour.</em>
            </h2>
            <div className="how-grid">
              <div className="how">
                <b>01</b>
                <h3>Gather your people</h3>
                <p>
                  Pinatas are theatre — birthdays, anniversaries, office celebrations, or gifting
                  with a gasp.
                </p>
              </div>
              <div className="how">
                <b>02</b>
                <h3>Crack it open</h3>
                <p>
                  Tap, break, smash — the shell gives way to surprises inside. Camera ready,
                  please.
                </p>
              </div>
              <div className="how">
                <b>03</b>
                <h3>Share (or don&apos;t)</h3>
                <p>
                  Divide the treasure fairly. AZESAMAN will not judge if the biggest piece finds
                  you.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {cat === "cookies" && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="love-card" style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "1.9rem" }}>Quantities, honestly</h3>
              <p style={{ margin: ".7rem 0 0", maxWidth: "none" }}>
                Love Cookies come as a jar of 6 pieces (₹160). Jar quantities for Chocochip, Coffee
                Berry Gud and Makhana cookies are being finalised — we show them as to-be-confirmed
                rather than invent a number. Keep cookies sealed, cool and dry.
              </p>
            </div>
            <IgContext reviews={[IG_REVIEWS[0]].filter(Boolean)} />
          </div>
        </section>
      )}

      {(cat === "bars" || cat === "cookies") && <Lab />}
    </>
  );
}
