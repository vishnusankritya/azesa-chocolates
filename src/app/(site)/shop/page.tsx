import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import ShopClient from "@/components/site/ShopClient";
import Lab from "@/components/site/Lab";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Shop All — AZESA Chocolates",
  description:
    "15 products + 6 bundles & hampers — bars ₹180, pinatas from ₹100, cookies from ₹150, hampers from ₹500. Handcrafted in Katihar, Bihar.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; focus?: string }>;
}) {
  const [catalog, params] = await Promise.all([getProducts(), searchParams]);
  const products = toSiteProducts(catalog);
  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Shop all
          </p>
          <h1>
            The whole <em>universe</em>
          </h1>
          <p>
            15 products + 6 bundles &amp; hampers — bars ₹180, pinatas from ₹100, cookies from ₹150,
            hampers from ₹500.
          </p>
        </div>
      </div>
      <ShopClient
        products={products}
        initialQuery={params.q ?? ""}
        focusSearch={params.focus === "search"}
      />
      <Lab />
    </>
  );
}
