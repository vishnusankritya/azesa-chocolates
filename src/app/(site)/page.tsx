import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteAddons, toSiteProducts } from "@/lib/site";
import HomeClient from "@/components/site/HomeClient";

// ISR: catalog rarely changes; re-render at most every 5 min.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "AZESA Chocolates — Taste The Infinity | Handcrafted in Katihar, Bihar",
  description:
    "Handcrafted chocolates, crack-open pinatas, cookies, bundles and custom hampers from Katihar, Bihar. Bars ₹180, pinatas from ₹100, hampers from ₹500. ₹500+ par delivery FREE.",
};

export default async function HomePage() {
  const catalog = await getProducts();
  const products = toSiteProducts(catalog);
  const addons = toSiteAddons(catalog);
  return <HomeClient products={products} addons={addons} />;
}
