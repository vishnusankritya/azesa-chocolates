import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import CategoryView from "@/components/site/CategoryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Chocolate Bars — ₹180 each | AZESA Chocolates",
  description:
    "Seven AZESA bars at ₹180 each — Mango, Cookie & Cream, Cranberry, Coffee Espresso (dark), Thandai (white), Strawberry and Biscoff (milk).",
};

export default async function BarsPage() {
  const catalog = await getProducts();
  return <CategoryView cat="bars" products={toSiteProducts(catalog)} />;
}
