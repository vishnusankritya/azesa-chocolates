"use client";

import { useState } from "react";
import type { SiteProduct } from "@/lib/site";
import { CAT_LABEL } from "@/lib/site";

/** Designed packaging-art placeholder (shown when a product has no photo). */
export function PackArt({ p, note = true }: { p: SiteProduct; note?: boolean }) {
  const artName = p.name.replace(/ (Bar|Pinata|Cookies)$/i, "");
  return (
    <div
      className="pack-art"
      style={{ background: p.color, color: p.ink }}
      role="img"
      aria-label={`${p.name} packaging artwork placeholder`}
    >
      <span className="pa-brand">Azesa</span>
      <span className="pa-inf">∞</span>
      <span className="pa-name">{artName}</span>
      <span className="pa-sub">{CAT_LABEL[p.cat] ?? ""}</span>
      {note ? <span className="pa-note">Artwork preview</span> : null}
    </div>
  );
}

/**
 * Real photo when we have one, otherwise (or if the file fails to load) the
 * packaging-art placeholder — so a missing asset never leaves a broken image.
 */
export function Media({ p }: { p: SiteProduct }) {
  const [broken, setBroken] = useState(false);
  if (!p.img || broken) return <PackArt p={p} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.img}
      alt={p.name}
      loading="lazy"
      decoding="async"
      onError={() => setBroken(true)}
    />
  );
}

/** Small "Save ₹X" note parsed from a variant label ("Pack of 5 · Save ₹50"). */
export function saveOf(label: string): string | null {
  const m = label.match(/Save (₹[0-9,]+)/);
  return m ? m[1] : null;
}
