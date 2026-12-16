"use client";

import { useState } from "react";

export type AdminProduct = {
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
  packs: { label: string; qty: number; price: number; mrp?: number | null; badge?: string | null }[] | null;
  promoText: string | null;
  showHighlights: boolean;
  showPacks: boolean;
  showPromo: boolean;
  showDiscount: boolean;
};

const AVAILABILITY = [
  ["available", "Available"],
  ["out_of_stock", "Out of stock"],
  ["coming_soon", "Coming soon"],
  ["hidden", "Hidden"],
] as const;

/** Product "type" decides which storefront section the product appears in
 *  (chocolate → /bars, pinata → /pinatas …). `addon` items never appear in the
 *  shop grid — they are the Build-Your-Own-Hamper add-ons / boxes. */
const TYPES = [
  ["chocolate", "Chocolate bar — /bars"],
  ["pinata", "Chocolate piñata — /pinatas"],
  ["cookie", "Cookie — /cookies"],
  ["bundle", "Bundle — /bundles (with pack pricing)"],
  ["hamper", "Hamper — /bundles (fixed-price hamper)"],
  ["addon", "Add-on / Hamper box — hamper builder only"],
] as const;

const TYPE_HINT: Record<string, string> = {
  chocolate: "Shows in Bars (₹ price on the card) and in Build Your Own Hamper items.",
  pinata: "Shows in Pinatas. Add packs (e.g. Pack of 4) to offer pack pricing.",
  cookie: "Shows in Cookies and in Build Your Own Hamper items.",
  bundle: "Shows in Bundles & Hampers. Packs show as variants; higher tiers get Save ₹X automatically.",
  hamper: "Shows in Bundles & Hampers. Use What's inside to list the components.",
  addon: "Only offered inside Build Your Own Hamper (add-ons and hamper boxes). Hidden from shop listings.",
};

const inputCls =
  "w-full rounded-xl border-2 border-brand-dark/20 bg-white px-3 py-2 text-sm text-brand-dark focus:border-brand-dark focus:outline-none";

const labelCls = "mb-1 block font-heading text-[11px] font-black uppercase tracking-wide text-brand-dark/60";
const hintCls = "mt-1 text-[11px] font-semibold leading-snug text-brand-dark/45";

interface Props {
  product: AdminProduct | null; // null => create new
  onSaved: () => void;
  onClose: () => void;
}

export default function ProductEditor({ product, onSaved, onClose }: Props) {
  const [f, setF] = useState({
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    type: product?.type ?? "chocolate",
    price: product?.price?.toString() ?? "",
    accentColor: product?.accentColor ?? "",
    ingredient: product?.ingredient ?? "",
    description: product?.description ?? "",
    contents: (product?.contents ?? []).join(", "),
    availability: product?.availability ?? "available",
    stock: product?.stock?.toString() ?? "0",
    highlights: (product?.highlights ?? []).join(", "),
    promoText: product?.promoText ?? "",
    mrp: product?.mrp?.toString() ?? "",
    tagline: product?.tagline ?? "",
    occasion: product?.occasion ?? "",
  });
  const [packs, setPacks] = useState<
    { label: string; qty: string; price: string; mrp: string; badge: string }[]
  >(
    (product?.packs ?? []).map((p) => ({
      label: p.label,
      qty: String(p.qty),
      price: String(p.price),
      mrp: p.mrp ? String(p.mrp) : "",
      badge: p.badge ?? "",
    }))
  );
  const [images, setImages] = useState<string[]>(product?.images ?? (product?.imageUrl ? [product.imageUrl] : []));
  const [newUrl, setNewUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF((p) => ({ ...p, [k]: e.target.value }));

  const addUrl = () => {
    const u = newUrl.trim();
    if (u && !images.includes(u)) setImages((i) => [...i, u]);
    setNewUrl("");
  };

  // Reorder images — index 0 is the storefront primary.
  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= images.length) return;
    setImages((arr) => {
      const next = [...arr];
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
  };
  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    setImages((arr) => [arr[idx], ...arr.slice(0, idx), ...arr.slice(idx + 1)]);
  };

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/products/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");
      setImages((i) => [...i, data.url]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    const price = Number(f.price);
    const mrp = f.mrp ? Number(f.mrp) : null;
    if (!f.name.trim() || Number.isNaN(price)) {
      setError("Name and a valid price are required.");
      setBusy(false);
      return;
    }
    // First image is the storefront primary.
    const imageUrl = images[0] ?? null;
    const payload = {
      slug: f.slug.trim(),
      name: f.name.trim(),
      type: f.type,
      price,
      mrp: mrp && mrp > 0 ? mrp : null,
      accentColor: f.accentColor.trim() || null,
      ingredient: f.ingredient.trim() || null,
      tagline: f.tagline.trim() || null,
      description: f.description.trim() || null,
      occasion: f.occasion.trim() || null,
      contents: f.contents.split(",").map((s) => s.trim()).filter(Boolean).length
        ? f.contents.split(",").map((s) => s.trim()).filter(Boolean)
        : null,
      imageUrl,
      images: images.length ? images : null,
      availability: f.availability,
      stock: Number(f.stock) || 0,
      highlights: f.highlights.split(",").map((s) => s.trim()).filter(Boolean).length
        ? f.highlights.split(",").map((s) => s.trim()).filter(Boolean)
        : null,
      packs: packs
        .filter((p) => p.label.trim() && p.price !== "")
        .map((p) => ({
          label: p.label.trim(),
          qty: Number(p.qty) || 1,
          price: Number(p.price) || 0,
          mrp: p.mrp ? Number(p.mrp) : null,
          badge: p.badge.trim() || null,
        })),
      promoText: f.promoText.trim() || null,
    };
    const isNew = !product;
    const url = isNew ? "/api/admin/products" : `/api/admin/products/${product.slug}`;
    try {
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed");
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setBusy(false);
    }
  };

  const del = async () => {
    if (!product) return;
    if (!window.confirm(`Delete "${product.name}" permanently? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${product.slug}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Delete failed");
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
      setBusy(false);
    }
  };

  const swatch = /^#[0-9a-fA-F]{6}$/.test(f.accentColor.trim()) ? f.accentColor.trim() : null;

  return (
    <div
      className="fixed inset-0 z-[120] grid place-items-start overflow-y-auto bg-[#1c1109]/60 p-4 backdrop-blur-sm md:place-items-center"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="my-6 w-full max-w-2xl rounded-3xl border-2 border-brand-dark bg-brand-cream p-6 shadow-[6px_6px_0_0_#1c1109] md:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-heading text-sm font-black uppercase tracking-[0.15em] text-[#f47920]">Azesa · Admin</p>
            <h2 className="mt-1 font-heading text-2xl font-black text-brand-dark">
              {product ? `Edit · ${product.name}` : "Add product"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close editor"
            onClick={onClose}
            className="cursor-pointer rounded-full border-2 border-brand-dark px-2.5 text-xl leading-none text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
          >
            ×
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Name</label>
            <input className={inputCls} value={f.name} onChange={set("name")} placeholder="Mango Bar" />
          </div>
          <div>
            <label className={labelCls}>Slug (URL: /shop/slug)</label>
            <input className={inputCls} value={f.slug} onChange={set("slug")} placeholder="mango" />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Storefront section (type)</label>
            <select className={inputCls} value={f.type} onChange={set("type")}>
              {TYPES.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <p className={hintCls}>{TYPE_HINT[f.type] ?? ""}</p>
          </div>
          <div>
            <label className={labelCls}>Availability</label>
            <select className={inputCls} value={f.availability} onChange={set("availability")}>
              {AVAILABILITY.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Stock count</label>
            <input className={inputCls} value={f.stock} onChange={set("stock")} inputMode="numeric" placeholder="40" />
          </div>
          <div>
            <label className={labelCls}>Price (₹)</label>
            <input className={inputCls} value={f.price} onChange={set("price")} inputMode="numeric" placeholder="180" />
          </div>
          <div>
            <label className={labelCls}>MRP (₹, optional — legacy)</label>
            <input className={inputCls} value={f.mrp} onChange={set("mrp")} inputMode="numeric" placeholder="—" />
          </div>
          <div>
            <label className={labelCls}>Ingredient line (subtitle)</label>
            <input
              className={inputCls}
              value={f.ingredient}
              onChange={set("ingredient")}
              placeholder="Alphonso Mango · Dark Chocolate"
            />
            <p className={hintCls}>Shown as the small line under the product name on cards + product page.</p>
          </div>
          <div>
            <label className={labelCls}>Accent colour</label>
            <div className="flex items-center gap-2">
              <input className={inputCls + " flex-1"} value={f.accentColor} onChange={set("accentColor")} placeholder="#f6c945" />
              <span
                title="Packaging-art placeholder colour (used when a product has no photo)"
                className="h-9 w-9 shrink-0 rounded-xl border-2 border-brand-dark/20"
                style={{ background: swatch ?? "#f3e3c2" }}
              />
            </div>
            <p className={hintCls}>Also the background of the packaging-art placeholder when there is no photo.</p>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              className={inputCls}
              rows={3}
              value={f.description}
              onChange={set("description")}
              placeholder="What makes it special…"
            />
            <p className={hintCls}>Shown on product cards and the product page.</p>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Highlights (comma-separated)</label>
            <input
              className={inputCls}
              value={f.highlights}
              onChange={set("highlights")}
              placeholder="Dark chocolate, Real Alphonso mango, Small batches"
            />
            <p className={hintCls}>
              Listed on the product page. The first highlight is also the badge on shop cards (bundles use
              the ingredient line instead).
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>What&apos;s inside (comma-separated)</label>
            <input
              className={inputCls}
              value={f.contents}
              onChange={set("contents")}
              placeholder="Mango Bar, Biscuit cookies, Thank-you card"
            />
            <p className={hintCls}>
              Shown as the &ldquo;What&apos;s inside&rdquo; list on hampers and custom bundles that are not one of the
              six preset bundles.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border-2 border-brand-dark/15 bg-white/60 p-4">
          <p className="mb-1 font-heading text-xs font-black uppercase tracking-wide text-brand-dark/70">Pack options</p>
          <p className="mb-3 text-[11px] font-semibold leading-snug text-brand-dark/45">
            Each pack becomes a variant button on cards + the product page (e.g. &ldquo;Pack of 5&rdquo;).
            Qty = units per pack (stock is counted in units); Price ₹ = pack price; Save ₹ is calculated
            automatically from the difference against singles.
          </p>
          <div className="space-y-2">
            {packs.map((p, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input
                  className={inputCls + " min-w-0 flex-1 sm:max-w-[150px]"}
                  value={p.label}
                  onChange={(e) => setPacks((arr) => arr.map((x, n) => (n === i ? { ...x, label: e.target.value } : x)))}
                  placeholder="Pack of 5"
                />
                <input
                  className={inputCls + " w-20"}
                  value={p.qty}
                  inputMode="numeric"
                  onChange={(e) => setPacks((arr) => arr.map((x, n) => (n === i ? { ...x, qty: e.target.value } : x)))}
                  placeholder="Qty"
                  title="Units in this pack"
                />
                <input
                  className={inputCls + " w-24"}
                  value={p.price}
                  inputMode="numeric"
                  onChange={(e) => setPacks((arr) => arr.map((x, n) => (n === i ? { ...x, price: e.target.value } : x)))}
                  placeholder="Price ₹"
                />
                <input
                  className={inputCls + " w-24"}
                  value={p.mrp}
                  inputMode="numeric"
                  onChange={(e) => setPacks((arr) => arr.map((x, n) => (n === i ? { ...x, mrp: e.target.value } : x)))}
                  placeholder="MRP ₹"
                  title="Optional MRP for the discount badge"
                />
                <input
                  className={inputCls + " w-28"}
                  value={p.badge}
                  onChange={(e) => setPacks((arr) => arr.map((x, n) => (n === i ? { ...x, badge: e.target.value } : x)))}
                  placeholder="Badge"
                  title="Optional badge, e.g. Best Deal"
                />
                <button
                  type="button"
                  aria-label="Remove pack option"
                  onClick={() => setPacks((arr) => arr.filter((_, n) => n !== i))}
                  className="cursor-pointer rounded-full border-2 border-brand-dark px-2.5 font-heading text-sm text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
                >
                  ×
                </button>
              </div>
            ))}
            {packs.length < 6 && (
              <button
                type="button"
                onClick={() => setPacks((arr) => [...arr, { label: "", qty: "1", price: "", mrp: "", badge: "" }])}
                className="cursor-pointer rounded-full border-2 border-brand-dark px-4 py-1.5 font-heading text-xs font-black uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
              >
                + Add pack
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <label className={labelCls}>Images ({images.length}) — first is the storefront image</label>
          <div className="flex flex-wrap gap-3">
            {images.map((img, idx) => (
              <div key={img + idx} className="relative h-20 w-20 overflow-hidden rounded-xl border-2 border-brand-dark bg-white">
                {/* Plain <img> on purpose: admins can attach an arbitrary URL
                    (not just hosts listed in next.config remotePatterns), and
                    next/image throws on unconfigured hosts — which would break
                    the editor. These are tiny admin-only thumbnails. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-full w-full object-contain p-1" loading="lazy" decoding="async" />
                {idx === 0 ? (
                  <span
                    title="Primary image (shown in storefront)"
                    className="absolute left-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#f47920] text-[10px] text-white"
                  >
                    ★
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label="Make this the primary image"
                    title="Set as primary"
                    onClick={() => makePrimary(idx)}
                    className="absolute left-0.5 top-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-brand-dark/30 bg-white text-[10px] text-brand-dark/60 hover:text-[#f47920]"
                  >
                    ☆
                  </button>
                )}
                {/* reorder: left/right */}
                <button
                  type="button"
                  aria-label="Move image left"
                  title="Move left"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="absolute bottom-0.5 left-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-brand-dark/70 text-xs font-black text-white disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Move image right"
                  title="Move right"
                  onClick={() => move(idx, 1)}
                  disabled={idx === images.length - 1}
                  className="absolute bottom-0.5 left-7 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-brand-dark/70 text-xs font-black text-white disabled:opacity-30"
                >
                  →
                </button>
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setImages((i) => i.filter((_, n) => n !== idx))}
                  className="absolute right-0.5 top-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-brand-dark bg-brand-dark text-xs font-black text-brand-cream"
                >
                  ×
                </button>
              </div>
            ))}
            {images.length === 0 && (
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-brand-dark/25 text-center font-heading text-[10px] uppercase tracking-wide text-brand-dark/40">
                No images
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input className={inputCls + " sm:max-w-xs"} value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="Paste image URL" />
            <button type="button" onClick={addUrl} className="cursor-pointer rounded-full border-2 border-brand-dark bg-brand-dark px-4 py-2 font-heading text-xs font-black uppercase tracking-wide text-brand-cream transition-colors hover:bg-brand-cream hover:text-brand-dark">
              Add URL
            </button>
            <label className="cursor-pointer rounded-full border-2 border-brand-dark px-4 py-2 font-heading text-xs font-black uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream">
              {busy ? "Uploading…" : "Upload image"}
              <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          </div>
          <p className={hintCls}>No photo? The storefront shows a packaging-art placeholder in the accent colour.</p>
        </div>

        <details className="mt-6 rounded-2xl border-2 border-brand-dark/10 bg-white/40 p-4">
          <summary className="cursor-pointer font-heading text-xs font-black uppercase tracking-wide text-brand-dark/60">
            Optional / legacy fields (not used by the new storefront)
          </summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Tagline</label>
              <input className={inputCls} value={f.tagline} onChange={set("tagline")} placeholder="Sweet, tropical" />
            </div>
            <div>
              <label className={labelCls}>Occasion</label>
              <input className={inputCls} value={f.occasion} onChange={set("occasion")} placeholder="Festive, gifting" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Promo ribbon text</label>
              <input
                className={inputCls}
                value={f.promoText}
                onChange={set("promoText")}
                placeholder="Free Shipping + 5% Prepaid Discount"
              />
            </div>
          </div>
        </details>

        {error && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          {product ? (
            <button
              type="button"
              onClick={del}
              disabled={busy}
              className="cursor-pointer rounded-full border-2 border-red-700 px-5 py-2 font-heading text-sm uppercase tracking-wide text-red-700 transition-colors hover:bg-red-700 hover:text-white disabled:opacity-50"
            >
              {busy ? "Deleting…" : "Delete product"}
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} disabled={busy} className="cursor-pointer rounded-full border-2 border-brand-dark px-5 py-2 font-heading text-sm uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream disabled:opacity-50">
              Cancel
            </button>
            <button type="button" onClick={save} disabled={busy} className="cursor-pointer rounded-full border-2 border-brand-dark bg-brand-dark px-6 py-2 font-heading text-sm font-black uppercase tracking-wide text-brand-cream shadow-[3px_3px_0_0_#1c1109] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-60">
              {busy ? "Saving…" : "Save product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
