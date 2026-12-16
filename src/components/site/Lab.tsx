"use client";

import { LAB } from "@/lib/site";
import { useSiteUI } from "@/context/SiteUI";

/** AZESA Lab — concepts only (register interest; not purchasable). */
export default function Lab() {
  const ui = useSiteUI();
  return (
    <section style={{ background: "var(--cream)", borderTop: "1.5px solid var(--ink)" }}>
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <p className="eyebrow">AZESA Lab — Coming Soon</p>
            <h2>
              Still in the <em>lab</em>
            </h2>
          </div>
          <p className="lede">
            Concepts we are experimenting with — not available to order yet. Register interest
            and AZESAMAN will remember you at launch.
          </p>
        </div>
        <div className="grid">
          {LAB.map((p) => (
            <article className="card" key={p.id}>
              <div className="card-img" aria-hidden="true">
                <div className="pack-art" style={{ background: p.color, color: p.ink }}>
                  <span className="pa-brand">Azesa</span>
                  <span className="pa-inf">∞</span>
                  <span className="pa-name">{p.name}</span>
                  <span className="pa-sub">{p.cat === "cookies" ? "Cookies" : "Chocolate Bars"}</span>
                </div>
                <span className="badge pist">Coming soon</span>
              </div>
              <div className="card-body">
                <h3>{p.name}</h3>
                <p className="desc">
                  AZESA Lab concept — flavour in development. No price yet, no order yet.
                </p>
                <div className="card-actions" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
                  <button
                    className="add"
                    type="button"
                    onClick={() => ui.toast(`Interest registered — ${p.name} ∞ Launch par sabse pehle khabar.`)}
                  >
                    Register interest
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Marquee() {
  const items = [
    "₹500+ par FREE delivery",
    "AZESA10 — 10% off",
    "Katihar same-day delivery",
    "Handcrafted in Katihar, Bihar",
    "Bahar 7–9 din mein delivery",
    "Taste The Infinity",
  ];
  const row = items.concat(items);
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((x, i) => (
          <span key={i}>∞&nbsp; {x}</span>
        ))}
      </div>
    </div>
  );
}
