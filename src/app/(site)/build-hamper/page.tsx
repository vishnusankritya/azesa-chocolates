import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteAddons, toSiteProducts } from "@/lib/site";
import HamperBuilder from "@/components/site/HamperBuilder";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Build Your Own Hamper — from ₹170 | AZESA Chocolates",
  description:
    "Chocolates, cookies, pinatas khud mix karo, keychain / crochet rose / apni photo add karo, box chuno — total live banta hai. ₹500+ par delivery FREE.",
};

export default async function BuildHamperPage() {
  const catalog = await getProducts();
  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Build Your Own Hamper
          </p>
          <h1>
            Apna hamper. <em>Apni marzi.</em>
          </h1>
          <p>
            Step 1: items chuno (bars, cookies, pinatas). Step 2: add-ons — keychain, crochet rose ya
            apni photo. Step 3: hamper box chuno. Total live banta hai, ₹170 se shuru — aur ₹500+
            par delivery FREE.
          </p>
        </div>
      </div>
      <HamperBuilder products={toSiteProducts(catalog)} addons={toSiteAddons(catalog)} />
    </>
  );
}
