/** A pack-size variant, e.g. { label: "Pack of 5", qty: 5, price: 649, mrp: 695, badge: "Best Deal" } */
export type PackOption = {
  label: string;
  qty: number;
  price: number;
  mrp?: number | null;
  badge?: string | null;
};

export interface CatalogProduct {
  id: string; // slug
  name: string;
  price: number;
  mrp?: number;
  type: "chocolate" | "cookie" | "hamper" | "pinata" | "bundle" | "addon";
  accentColor?: string;
  ingredient?: string;
  tagline?: string;
  description?: string;
  occasion?: string;
  contents?: string[];
  image?: string;
  images?: string[];
  availability?: "available" | "out_of_stock" | "coming_soon" | "hidden";
  stock?: number;
  // ── Card feature pack (all admin-editable + toggleable) ───────────────────
  highlights?: string[];
  packs?: PackOption[];
  promoText?: string;
  showHighlights?: boolean;
  showPacks?: boolean;
  showPromo?: boolean;
  showDiscount?: boolean;
}

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  type: string;
  price: number;
  mrp: number | null;
  accentColor: string | null;
  ingredient: string | null;
  tagline: string | null;
  description: string | null;
  occasion: string | null;
  contents: string[] | null;
  imageUrl: string | null;
  images: string[] | null;
  availability: string;
  stock: number;
  highlights: string[] | null;
  packs: PackOption[] | null;
  promoText: string | null;
  showHighlights: boolean;
  showPacks: boolean;
  showPromo: boolean;
  showDiscount: boolean;
};

const webp = (u: string) => u.replace(/\.png$/i, ".webp");

export function rowToProduct(p: ProductRow): CatalogProduct {
  // Image optimization: all product art converted PNG→WebP (≈90% smaller).
  // Remap any legacy .png path stored in the DB to the new .webp asset so
  // existing deployments don't 404.
  const imageUrl = p.imageUrl ? webp(p.imageUrl) : null;
  const images = p.images?.filter(Boolean).map(webp) ?? null;
  return {
    id: p.slug,
    name: p.name,
    price: p.price,
    ...(p.mrp ? { mrp: p.mrp } : {}),
    type: p.type as CatalogProduct["type"],
    ...(p.accentColor ? { accentColor: p.accentColor } : {}),
    ...(p.ingredient ? { ingredient: p.ingredient } : {}),
    ...(p.tagline ? { tagline: p.tagline } : {}),
    ...(p.description ? { description: p.description } : {}),
    ...(p.occasion ? { occasion: p.occasion } : {}),
    ...(p.contents ? { contents: p.contents } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(images?.length ? { images } : {}),
    availability: (p.availability as CatalogProduct["availability"]) ?? "available",
    stock: p.stock ?? 0,
    ...(p.highlights?.length ? { highlights: p.highlights } : {}),
    ...(p.packs?.length ? { packs: p.packs } : {}),
    ...(p.promoText ? { promoText: p.promoText } : {}),
    showHighlights: Boolean(p.showHighlights),
    showPacks: Boolean(p.showPacks),
    showPromo: Boolean(p.showPromo),
    showDiscount: Boolean(p.showDiscount),
  };
}

/** Price for a given pack label, falling back to the single-unit price. */
export function packPrice(product: CatalogProduct, packLabel?: string | null): number {
  if (!packLabel) return product.price;
  const pack = product.packs?.find((x) => x.label === packLabel);
  return pack ? pack.price : product.price;
}

/** MRP for a given pack label, falling back to the product MRP. */
export function packMrp(product: CatalogProduct, packLabel?: string | null): number | undefined {
  if (packLabel) {
    const pack = product.packs?.find((x) => x.label === packLabel);
    if (pack?.mrp) return pack.mrp;
  }
  return product.mrp ?? undefined;
}

/** Whole-percent discount, or undefined when there is no real saving. */
export function discountPercent(price: number, mrp?: number | null): number | undefined {
  if (!mrp || mrp <= price) return undefined;
  return Math.round(((mrp - price) / mrp) * 100);
}
