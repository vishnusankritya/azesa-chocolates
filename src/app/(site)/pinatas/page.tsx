import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import CategoryView from "@/components/site/CategoryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Chocolate Pinatas — from ₹100 | AZESA Chocolates",
  description:
    "Crack-open chocolate pinatas from ₹100 a piece — Cookie & Cream, Biscoff, Kunafa and Strawberry Tiramisu. Packs save up to ₹150.",
};

export default async function PinatasPage() {
  const catalog = await getProducts();
  return <CategoryView cat="pinatas" products={toSiteProducts(catalog)} />;
}
