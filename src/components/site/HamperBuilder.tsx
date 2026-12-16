"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import { INR, SITE, type SiteAddon, type SiteProduct } from "@/lib/site";
import { Media } from "@/components/site/PackArt";

type Line = { label: string; amount: number };

function AddonArt({ id }: { id: string }) {
  if (id === "box-wooden") {
    return (
      <svg viewBox="0 0 96 76" aria-hidden="true">
        <rect x="16" y="26" width="64" height="42" fill="#8a5a2b" />
        <rect x="12" y="16" width="72" height="12" fill="#6f4520" />
        <path d="M32 28 V68 M48 28 V68 M64 28 V68" stroke="#f0dfbc" />
        <rect x="43" y="22" width="10" height="10" fill="#f6c945" />
      </svg>
    );
  }
  if (id === "box-cardboard") {
    return (
      <svg viewBox="0 0 96 76" aria-hidden="true">
        <rect x="18" y="30" width="60" height="38" fill="#d9b380" />
        <path d="M18 30 L30 16 H66 L78 30" fill="#e8c795" />
        <path d="M48 16 V68" />
        <path d="M18 42 H78" />
      </svg>
    );
  }
  if (id === "addon-keychain") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="21" cy="21" r="12" />
        <path d="M29 29 L40 40" />
        <rect x="35" y="35" width="21" height="21" rx="6" transform="rotate(45 45.5 45.5)" />
        <circle cx="45.5" cy="45.5" r="3.2" />
      </svg>
    );
  }
  if (id === "addon-crochet-rose") {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 12a11 11 0 1 1-11 11 8 8 0 1 0 8-8 5 5 0 1 1-5 5" />
        <path d="M32 34v20" />
        <path d="M32 46c-6 0-10-3.5-11-9 5.5 0 9.5 3 11 9Z" />
        <path d="M32 52c6 0 10-3.5 11-9-5.5 0-9.5 3-11 9Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="9" y="13" width="46" height="38" rx="4" />
      <circle cx="22" cy="25" r="4" />
      <path d="M12 47 L27 33 L37 42 L44 36 L52 44" />
    </svg>
  );
}

export default function HamperBuilder({
  products,
  addons,
}: {
  products: SiteProduct[];
  addons: SiteAddon[];
}) {
  const { add } = useCart();
  const ui = useSiteUI();

  const [sel, setSel] = useState<Record<string, number>>({});
  const [addonQty, setAddonQty] = useState<Record<string, number>>({});
  const [box, setBox] = useState<string | null>(null);
  const [boxNeed, setBoxNeed] = useState(false);

  const edibleProducts = useMemo(
    () => products.filter((p) => p.dbType !== "bundle" && p.dbType !== "hamper"),
    [products]
  );
  const addonItems = useMemo(() => addons.filter((a) => a.group === "addon"), [addons]);
  const boxItems = useMemo(() => addons.filter((a) => a.group === "box"), [addons]);

  const bars = edibleProducts.filter((p) => p.cat === "bars");
  const cookies = edibleProducts.filter((p) => p.cat === "cookies");
  const pinatas = edibleProducts.filter((p) => p.cat === "pinatas");

  const t = useMemo(() => {
    const items: Line[] = [];
    let itemsTotal = 0;
    let edible = 0;
    for (const p of edibleProducts) {
      p.variants.forEach((v, vi) => {
        const q = sel[`${p.id}:${vi}`] || 0;
        if (!q) return;
        items.push({ label: `${q} × ${p.name} (${v.label})`, amount: v.price * q });
        itemsTotal += v.price * q;
        edible += q;
      });
    }
    const addonLines: Line[] = [];
    let addonsTotal = 0;
    let addonCount = 0;
    for (const a of addonItems) {
      const q = addonQty[a.id] || 0;
      if (!q) continue;
      addonLines.push({ label: `${q} × ${a.name}`, amount: a.price * q });
      addonsTotal += a.price * q;
      addonCount += q;
    }
    const boxDef = box ? boxItems.find((b) => b.id === box) ?? null : null;
    const boxPrice = boxDef ? boxDef.price : 0;
    return {
      items,
      addons: addonLines,
      box: boxDef,
      itemsTotal,
      addonsTotal,
      boxPrice,
      total: itemsTotal + addonsTotal + boxPrice,
      edible,
      addonCount,
      ready: edible > 0 && Boolean(boxDef),
    };
  }, [edibleProducts, addonItems, boxItems, sel, addonQty, box]);

  // Sticky bar visibility (adds bottom padding to the page while visible).
  useEffect(() => {
    const show = t.total > 0;
    document.body.classList.toggle("boxbar-on", show);
    return () => document.body.classList.remove("boxbar-on");
  }, [t.total]);

  const bump = (id: string, vi: number, delta: number) => {
    setSel((prev) => {
      const key = `${id}:${vi}`;
      const next = Math.max(0, Math.min(99, (prev[key] || 0) + delta));
      const out = { ...prev };
      if (next === 0) delete out[key];
      else out[key] = next;
      return out;
    });
  };

  const bumpAddon = (id: string, delta: number) => {
    setAddonQty((prev) => {
      const next = Math.max(0, Math.min(99, (prev[id] || 0) + delta));
      const out = { ...prev };
      if (next === 0) delete out[id];
      else out[id] = next;
      return out;
    });
  };

  const addHamper = () => {
    const cur = t;
    if (!cur.edible) {
      ui.toast("Pehle Step 1 se kuch meetha chuno — bar, cookie ya pinata.");
      return;
    }
    if (!cur.box) {
      setBoxNeed(true);
      ui.toast("Step 3 mein hamper box chuno — Cardboard ₹70 ya Wooden Aesthetic ₹400.");
      window.setTimeout(() => setBoxNeed(false), 1200);
      return;
    }
    for (const p of edibleProducts) {
      p.variants.forEach((v, vi) => {
        const q = sel[`${p.id}:${vi}`] || 0;
        if (q > 0) add(p.id, q, v.pack);
      });
    }
    for (const a of addonItems) {
      const q = addonQty[a.id] || 0;
      if (q > 0) add(a.id, q);
    }
    add(cur.box.id, 1);
    ui.toast(`Hamper added — ${INR(cur.total)} ∞`);
    ui.openCart();
  };

  const hsGroup = (title: string, lines: Line[]) =>
    lines.length ? (
      <div className="hs-group">
        <h4>{title}</h4>
        {lines.map((l) => (
          <div className="hs-line" key={l.label}>
            <span>{l.label}</span>
            <span>{INR(l.amount)}</span>
          </div>
        ))}
      </div>
    ) : null;

  const toFree = SITE.freeDeliveryOver - t.total;
  const pct = Math.min(100, Math.round((t.total / SITE.freeDeliveryOver) * 100));

  const quickIds = ["chhota-tohfa-hamper", "mehfil-hamper", "shaandaar-hamper"];
  const quick = quickIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is SiteProduct => Boolean(p));

  const row = (p: SiteProduct) => {
    const totalQ = p.variants.reduce((sum, _v, vi) => sum + (sel[`${p.id}:${vi}`] || 0), 0);
    const multi = p.variants.length > 1;
    const firstVi = p.variants.findIndex((_v, vi) => (sel[`${p.id}:${vi}`] || 0) > 0);
    const activeVi = firstVi >= 0 ? firstVi : 0;
    const activeV = p.variants[activeVi];

    return (
      <div className={`hrow${totalQ > 0 ? " on" : ""}`} key={p.id}>
        <div className="hrow-thumb">
          <Media p={p} />
        </div>
        <div className="hrow-main">
          <b>{p.name}</b>
          <small>{p.meta}</small>
          <span className={`hrow-pill${totalQ > 0 && multi ? " show" : ""}`}>
            {totalQ > 0 ? `Hamper mein: ${totalQ}` : ""}
          </span>
        </div>
        <div className="hrow-ctl">
          {multi ? (
            <select
              aria-label={`Option for ${p.name}`}
              value={activeVi}
              onChange={(e) => {
                const vi = Number(e.target.value);
                // Move whatever quantity is already selected onto the new variant.
                setSel((prev) => {
                  const out = { ...prev };
                  let q = 0;
                  p.variants.forEach((_v, i) => {
                    if (i !== vi && out[`${p.id}:${i}`]) {
                      q += out[`${p.id}:${i}`];
                      delete out[`${p.id}:${i}`];
                    }
                  });
                  q += out[`${p.id}:${vi}`] || 0;
                  if (q > 0) out[`${p.id}:${vi}`] = Math.min(99, q);
                  return out;
                });
              }}
            >
              {p.variants.map((vr, i) => (
                <option key={vr.label} value={i}>
                  {vr.label} · {INR(vr.price)}
                </option>
              ))}
            </select>
          ) : (
            <span className="hrow-price">{INR(activeV.price)}</span>
          )}
          <span className="qty">
            <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => bump(p.id, activeVi, -1)}>
              −
            </button>
            <span>{totalQ}</span>
            <button type="button" aria-label={`Add one ${p.name}`} onClick={() => bump(p.id, activeVi, 1)}>
              +
            </button>
          </span>
        </div>
      </div>
    );
  };

  const catBlock = (title: string, note: string, colour: string, list: SiteProduct[]) => (
    <>
      <div className="hcat">
        <i style={{ background: colour }} />
        {title}
        <span>{note}</span>
      </div>
      {list.map(row)}
    </>
  );

  return (
    <section id="buildHamper">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <p className="eyebrow">Build Your Own Hamper</p>
            <h2>
              Apna hamper. <em>Apni marzi.</em>
            </h2>
          </div>
          <p className="lede">
            Chocolates, cookies, pinatas mix karo, keychain / crochet rose / apni photo add karo, box
            chuno — total live banta hai. ₹170 se shuru, ₹500+ par delivery FREE.
          </p>
        </div>

        {quick.length > 0 && (
          <>
            <div className="hcat" style={{ marginTop: 0 }}>
              <i style={{ background: "var(--gold)" }} />
              Ready hampers — jaldi hai toh yeh lo
              <span>Teeno par delivery FREE</span>
            </div>
            <div className="hamper-quick">
              {quick.map((p) => (
                <div className="hq" key={p.id}>
                  <div className="hq-tile" style={{ background: p.color, color: p.ink }} aria-hidden="true">
                    ∞
                  </div>
                  <div className="hq-main">
                    <b>{p.name}</b>
                    <small>{p.meta}</small>
                  </div>
                  <div className="hq-side">
                    <span className="price">{INR(p.variants[0].price)}</span>
                    <button
                      className="add"
                      type="button"
                      aria-label={`Add ${p.name} to cart, ${INR(p.variants[0].price)}`}
                      onClick={() => {
                        add(p.id, 1, p.variants[0].pack);
                        ui.toast(`Added to cart — ${p.name} ∞`);
                      }}
                    >
                      Add +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="hamper-grid">
          <div>
            <div className="hstep" id="hamperStep1">
              <div className="hstep-head">
                <span className="hstep-num">1</span>
                <div>
                  <h3>Items chuno</h3>
                  <p>
                    Chocolates, cookies, pinatas — jo chahiye, jitna chahiye. Sab real catalogue
                    prices par, pinata piece ya pack dono chalega.
                  </p>
                </div>
              </div>
              {catBlock("Chocolate Bars", "₹180 each", "#4a2c14", bars)}
              {catBlock("Cookies", "₹150 se", "#c98a3d", cookies)}
              {catBlock("Chocolate Pinatas", "₹100/pc se · packs bhi", "#b30d24", pinatas)}
            </div>

            <div className="hstep" id="hamperStep2">
              <div className="hstep-head">
                <span className="hstep-num">2</span>
                <div>
                  <h3>Add-ons</h3>
                  <p>
                    Optional, par dil khush kar denge — keychain, crochet rose, ya tumhari apni
                    photo hamper ke saath.
                  </p>
                </div>
              </div>
              <div className="addon-grid">
                {addonItems.map((a) => {
                  const q = addonQty[a.id] || 0;
                  return (
                    <article className={`addon${q > 0 ? " on" : ""}`} key={a.id}>
                      <div className="addon-art" style={{ background: a.color, color: a.ink }}>
                        <AddonArt id={a.id} />
                        <span className="art-note">Artwork preview</span>
                      </div>
                      <div className="addon-body">
                        <b>{a.name}</b>
                        <small>{a.desc}</small>
                        {a.id === "addon-custom-photo" && (
                          <p className="photo-note">
                            Custom photo add-on selected hone par order summary mein likha aayega:
                            “photo WhatsApp par bhejni hai” — order bhejne ke baad isi WhatsApp chat
                            mein apni photo attach kar do. Photo is website par upload/store nahi
                            hoti.
                          </p>
                        )}
                        <div className="addon-foot">
                          <span className="price">{INR(a.price)}</span>
                          <span className="qty">
                            <button type="button" aria-label={`Remove one ${a.name}`} onClick={() => bumpAddon(a.id, -1)}>
                              −
                            </button>
                            <span>{q}</span>
                            <button type="button" aria-label={`Add one ${a.name}`} onClick={() => bumpAddon(a.id, 1)}>
                              +
                            </button>
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="hstep" id="hamperStep3">
              <div className="hstep-head">
                <span className="hstep-num">3</span>
                <div>
                  <h3>Hamper box chuno</h3>
                  <p>Ek box choose karna zaroori hai — bina box ke hamper adhoora hai.</p>
                </div>
              </div>
              <div className="box-choices" role="radiogroup" aria-label="Choose your hamper box">
                {boxItems.map((b) => {
                  const active = box === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`box-choice${active ? " on" : ""}${boxNeed && !active ? " need" : ""}`}
                      aria-label={`${b.name}, ${INR(b.price)}`}
                      onClick={() => setBox(b.id)}
                    >
                      <span className="bc-art" style={{ background: b.color, color: b.ink }}>
                        <AddonArt id={b.id} />
                        <span className="art-note">Artwork preview</span>
                      </span>
                      <span className="bc-body">
                        <b>{b.name}</b>
                        <small>{b.desc}</small>
                        <span className="bc-row">
                          <span className="price">{INR(b.price)}</span>
                          <span className="bc-pick">{active ? "Selected ✓" : "Choose karo"}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="box-summary hamper-summary">
            <p className="eyebrow" style={{ color: "var(--butter)" }}>
              Your hamper
            </p>
            <h3>
              {t.edible}
              {t.edible === 1 ? " item" : " items"}
              {t.addonCount
                ? ` + ${t.addonCount}${t.addonCount === 1 ? " add-on" : " add-ons"}`
                : ""}
            </h3>
            <div>
              {!t.items.length && !t.addons.length && !t.box && (
                <div className="box-lines">
                  Hamper khaali hai — Step 1 se kuch meetha chuno, AZESAMAN dekh raha hai.
                </div>
              )}
              {hsGroup("Items", t.items)}
              {hsGroup("Add-ons", t.addons)}
              {t.box && hsGroup("Hamper box", [{ label: t.box.name, amount: t.boxPrice }])}
              {t.edible > 0 && !t.box && (
                <div className="hs-missing">
                  Bas ek step bacha hai — Step 3 mein hamper box chuno (Cardboard ₹70 ya Wooden
                  Aesthetic ₹400).
                </div>
              )}
              {t.edible === 0 && (t.addonCount > 0 || t.box) && (
                <div className="hs-missing">
                  Hamper mein kuch khaane ko bhi chahiye — Step 1 se ek bar, cookie ya pinata add
                  karo.
                </div>
              )}
              {(addonQty["addon-custom-photo"] || 0) > 0 && (
                <div className="hs-photo">
                  Custom photo add-on selected — photo WhatsApp par bhejni hai (order bhejne ke baad
                  isi chat mein apni photo attach kar do).
                </div>
              )}
            </div>
            <div className="box-total">{INR(t.total)}</div>
            <div className="hs-free">
              {t.total > 0 ? (
                <>
                  {toFree > 0 ? (
                    <>
                      {INR(toFree)} aur add karo, <b>delivery FREE!</b> (₹500+ order par)
                    </>
                  ) : (
                    <>
                      ∞ <b>Delivery FREE</b> — yeh hamper ₹500+ ka hai. Katihar same-day · bahar 7–9
                      din
                    </>
                  )}
                  <div className="progress">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                </>
              ) : (
                "₹500+ ke order par delivery FREE — Katihar same-day, bahar 7–9 din."
              )}
            </div>
            <button
              type="button"
              className="btn btn-gold"
              style={{ width: "100%", marginTop: "1rem" }}
              onClick={addHamper}
            >
              {t.total > 0 ? `Add hamper to cart — ${INR(t.total)}` : "Add hamper to cart"}
            </button>
            <Link
              className="btn btn-ghost"
              style={{ width: "100%", marginTop: ".6rem" }}
              href="/contact"
            >
              Custom ke liye baat karo
            </Link>
            <p className="form-note" style={{ color: "#e8d5ba", marginTop: ".8rem" }}>
              Promo {SITE.promoCode} cart mein apply hota hai. Katihar same-day · bahar 7–9 din.
            </p>
          </aside>
        </div>
      </div>

      {/* Sticky bar */}
      <div className={`box-bar${t.total > 0 ? " show" : ""}`} aria-live="polite">
        <div className="bb-info">
          <small>
            {!t.edible
              ? "Your hamper · items chuno"
              : !t.box
                ? "Your hamper · box chuno (Step 3)"
                : `Your hamper · ${t.edible}${t.edible === 1 ? " item" : " items"} · ready ∞`}
          </small>
          <b>{INR(t.total)}</b>
        </div>
        <button className="btn btn-gold" type="button" onClick={addHamper}>
          {t.ready ? "Add to cart →" : !t.edible ? "Items chuno →" : "Box chuno →"}
        </button>
      </div>
    </section>
  );
}
