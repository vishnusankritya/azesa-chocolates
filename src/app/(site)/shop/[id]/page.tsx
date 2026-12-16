import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/server/catalog";
import { toSiteProducts } from "@/lib/site";
import ProductClient from "@/components/site/ProductClient";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = await getProductBySlug(id);
  if (!p) return { title: "Product not found — AZESA Chocolates" };
  return {
    title: `${p.name} — AZESA Chocolates`,
    description: p.description ?? p.tagline ?? `Handcrafted ${p.name} from AZESA Chocolates, Katihar.`,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [catalog, product] = await Promise.all([getProducts(), getProductBySlug(id)]);
  const all = toSiteProducts(catalog);
  const match = all.find((p) => p.id === product?.id);
  if (!match) notFound();
  return <ProductClient product={match} all={all} />;
}
