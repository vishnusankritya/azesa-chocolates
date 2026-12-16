import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import ProductCard from "@/components/site/ProductCard";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Bundles & Hampers — from ₹500 | AZESA Chocolates",
  description:
    "Six-Bar Panorama ₹1,080 · Pinata Party ₹1,850 (17 pieces) · Cookie Set ₹660 · hampers ₹500, ₹990, ₹1,500. Every total = the real sum of its components. ₹500+ par delivery FREE.",
};

export default async function BundlesPage() {
  const catalog = await getProducts();
  const products = toSiteProducts(catalog);
  const bundles = products.filter((p) => p.cat === "bundles");

  return (
    <>
      <div className="cat-hero" style={{ background: "#5c0613" }}>
        <div className="wrap">
          <p className="crumb" style={{ color: "#e8d5ba" }}>
            <Link href="/">Home</Link> › <Link href="/shop">Shop</Link> › Bundles &amp; Hampers
          </p>
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Bundles &amp; Hampers
          </p>
          <h1>
            Ek box. <em>Poori kahani.</em>
          </h1>
          <p>
            Six-Bar Panorama ₹1,080 · Pinata Party ₹1,850 (17 pieces) · Cookie Set ₹660 · hampers
            ₹500, ₹990, ₹1,500. Har total andar ki cheezon ke real prices ka sum hai — aur ₹500+
            par delivery FREE.
          </p>
        </div>
      </div>

      <section style={{ background: "var(--cream)", borderBlock: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Bundles &amp; hampers</p>
              <h2>
                Pick your <em>bundle</em>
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
          <p
            style={{
              textAlign: "center",
              marginTop: "2rem",
              display: "flex",
              gap: ".7rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link className="btn btn-dark" href="/build-hamper">
              Build your own hamper
            </Link>
            <Link className="btn btn-outline" href="/gifting">
              Custom hamper enquiry
            </Link>
          </p>
        </div>
      </section>

      <section>
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow">Custom chahiye?</p>
            <h2>
              Apna hamper, <em>apni marzi</em>
            </h2>
            <p className="lede">
              Bundle pasand aaya par kuch swap karna hai? Build Your Own Hamper mein chocolates,
              cookies aur pinatas khud mix karo, keychain / crochet rose / apni photo add karo, box
              chuno — ya custom hamper ke liye Gifting page par enquiry bhejo.
            </p>
            <p style={{ marginTop: "1.6rem", display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
              <Link className="btn btn-red" href="/build-hamper">
                Build your own hamper
              </Link>
              <Link className="btn btn-outline" href="/gifting">
                Custom hamper enquiry
              </Link>
            </p>
          </div>
          <div className="split-img reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/biscoff-boxes.jpg"
              alt="Azesa Biscoff Pinata gift boxes"
              style={{ objectPosition: "50% 45%" }}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>
    </>
  );
}
