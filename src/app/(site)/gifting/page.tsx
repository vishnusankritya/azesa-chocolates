import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/server/catalog";
import { toSiteAddons, toSiteProducts, waLink } from "@/lib/site";
import HamperBuilder from "@/components/site/HamperBuilder";
import ProductCard from "@/components/site/ProductCard";
import { GiftForm } from "@/components/site/Forms";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Gifting — Hampers, Bundles & Custom Boxes | AZESA Chocolates",
  description:
    "Apna hamper khud banao ₹170 se, ya ready hampers ₹500, ₹990, ₹1,500 mein lo. Custom anniversary hampers, personalised artwork boxes, Polaroid keepsake boxes. ₹500+ par delivery FREE.",
};

const GIFT_IDS = ["biscoff", "strawberry-tiramisu", "kunafa-pinata", "mango", "love-cookies", "cookie-pinata"];

const CUSTOM = [
  ["Custom anniversary hampers", "Couple ki kahani, dates aur pasandeeda flavours — ek hamper mein."],
  ["Personalised couple artwork box", "Aapki photo se bana custom artwork box ke upar — gift jo frame ho jaye."],
  ["Polaroid keepsake gift box", "Chocolates ke saath Polaroid-style yaadein, keepsake ki tarah sambhal ke."],
];

export default async function GiftingPage() {
  const catalog = await getProducts();
  const products = toSiteProducts(catalog);
  const addons = toSiteAddons(catalog);
  const byId = new Map(products.map((p) => [p.id, p]));
  const gifts = GIFT_IDS.map((id) => byId.get(id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );
  const bundles = products.filter((p) => p.cat === "bundles");

  return (
    <>
      <div className="cat-hero" style={{ background: "#5c0613" }}>
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Gifting
          </p>
          <h1>
            GIVE SOMETHING <em>THEY WON&apos;T FORGET.</em>
          </h1>
          <p>
            Apna hamper khud banao ₹170 se — chocolates, cookies, pinatas, keychain, crochet rose,
            apni photo. Ya ready hampers ₹500, ₹990, ₹1,500 mein lo. ₹500+ par delivery FREE —
            Katihar same-day, bahar 7–9 din.
          </p>
        </div>
      </div>

      <HamperBuilder products={products} addons={addons} />

      <section style={{ background: "var(--cream)", borderBlock: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Bundles &amp; hampers</p>
              <h2>
                Hampers &amp; bundles, <em>ready to send</em>
              </h2>
            </div>
            <p className="lede">
              Har bundle = andar ki cheezon ka seedha total. Chhota Tohfa ₹500 = delivery FREE!
            </p>
          </div>
          <div className="grid grid3">
            {bundles.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: "2rem", display: "flex", gap: ".7rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn btn-dark" href="/bundles">
              All bundles &amp; hampers
            </Link>
            <Link className="btn btn-outline" href="/build-hamper">
              Ya apna hamper banao
            </Link>
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="b2b-linkcard reveal">
            <div>
              <p className="eyebrow">B2B Gifting</p>
              <h3>Business ke liye gifting?</h3>
              <p>
                Tanishq, Mahakali Hyundai, PC Jeweller aur 20+ brands ke saath kaam ho chuka hai —
                festive hampers, car-delivery gifts aur event treats ke liye humari dedicated B2B
                page dekho.
              </p>
            </div>
            <Link className="btn btn-gold" href="/b2b-gifting">
              B2B Gifting →
            </Link>
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 0 }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Personalised, dil se</p>
              <h2>
                Custom hampers, <em>your story inside</em>
              </h2>
            </div>
            <p className="lede">
              AZESA ki khaasiyat: custom anniversary hampers, personalised couple artwork boxes aur
              Polaroid keepsake gift boxes. Photo/artwork bhejo, hum box ko yaad bana denge.
            </p>
          </div>
          <div className="how-grid" style={{ marginTop: 0 }}>
            {CUSTOM.map(([title, desc]) => (
              <div className="how" key={title}>
                <h3 style={{ marginTop: 0 }}>{title}</h3>
                <p>{desc}</p>
                <p style={{ marginTop: "1rem" }}>
                  <a
                    className="btn btn-red"
                    target="_blank"
                    rel="noopener"
                    href={waLink(`Hi AZESA! Mujhe ${title} ke baare mein jaanna hai. Details bhej dijiye.`)}
                  >
                    WhatsApp par poochho
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">Gift picks</p>
              <h2>
                Chhote tohfe, <em>badi khushi</em>
              </h2>
            </div>
          </div>
          <div className="grid grid3">
            {gifts.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: "var(--cream)", borderTop: "1.5px solid var(--ink)" }}>
        <div className="wrap split">
          <div className="split-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/biscoff-boxes.jpg"
              alt="Azesa Biscoff Pinata gift boxes"
              style={{ objectPosition: "50% 45%" }}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div>
            <p className="eyebrow">Custom enquiry</p>
            <h2>
              LET&apos;S CREATE SOMETHING <em>MEMORABLE.</em>
            </h2>
            <p className="lede" style={{ marginBottom: "1.6rem" }}>
              Tell us the occasion, quantity and budget. We reply with curation options — the form
              prepares a ready-to-send enquiry for WhatsApp, copy or download.
            </p>
            <GiftForm />
          </div>
        </div>
      </section>
    </>
  );
}
