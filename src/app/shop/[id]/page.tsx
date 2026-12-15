import { notFound } from "next/navigation";
import { getProducts, getProductBySlug } from "@/server/catalog";
import ProductGallery from "@/components/ProductGallery";
import AnnouncementBar from "@/components/AnnouncementBar";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ProductBuyBox from "@/components/ProductBuyBox";
import Button from "@/components/ui/Button";
import HamperDetail from "@/components/HamperDetail";

export const revalidate = 300; // ISR product detail

export async function generateStaticParams() {
  const list = await getProducts();
  return list.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductBySlug(id);
  return {
    title: product ? `${product.name} — Azesa Chocolates` : "Not Found — Azesa Chocolates",
    description: product
      ? `${product.name}: ${product.tagline ?? ""} ${product.ingredient ?? ""}. Handcrafted in Katihar, Bihar. No palm oil, no artificial colours.`
      : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductBySlug(id);
  if (!product) notFound();

  const all = await getProducts();
  const related = [
    ...all.filter((p) => p.id !== product.id && p.type === product.type),
    ...all.filter((p) => p.id !== product.id && p.type !== product.type),
  ].slice(0, 4);

  if (product.type === "hamper") {
    return (
      <>
        <div className="bg-brand-cream p-2 md:p-3">
          <div className="flex flex-col gap-2 md:gap-3">
            <AnnouncementBar />
            <Nav />
          </div>
        </div>
        <main>
          <HamperDetail product={product} related={related} />
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="bg-brand-cream p-2 md:p-3">
        <div className="flex flex-col gap-2 md:gap-3">
          <AnnouncementBar />
          <Nav />
        </div>
      </div>
      <main>
        <section className="bg-white py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <Button href="/shop" className="inline-flex">
              ← Back to shop
            </Button>

            <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
              <ProductGallery src={product.image} images={product.images} alt={product.name} />

              <ProductBuyBox product={product} />
            </div>

            <div className="mt-16 md:mt-24">
              <div className="mb-8 flex items-center justify-between">
                <h2
                  className="font-heading text-brand-dark"
                  style={{ fontSize: "clamp(22px, 2.8vw, 32px)" }}
                >
                  You may also like
                </h2>
                <Button href="/shop" className="hidden md:inline-flex">
                  View All
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}