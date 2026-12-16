import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import CategoryView from "@/components/site/CategoryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Cookies — from ₹150 | AZESA Chocolates",
  description:
    "Chocochip ₹150, Love Cookies made with ghee ₹160, Coffee Berry Gud ₹170, Makhana ₹180. Handcrafted in Katihar, Bihar.",
};

export default async function CookiesPage() {
  const catalog = await getProducts();
  return <CategoryView cat="cookies" products={toSiteProducts(catalog)} />;
}
