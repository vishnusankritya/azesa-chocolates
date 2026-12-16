"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import { useProducts } from "@/lib/useProducts";
import {
  GUIDE,
  IG_REVIEWS,
  INR,
  SITE,
  toSiteProductLoose,
  toSiteProducts,
  waLink,
  type GuideRec,
} from "@/lib/site";
import { Media } from "@/components/site/PackArt";

const NAV = [
  ["/", "Home"],
  ["/shop", "Shop All"],
  ["/bars", "Bars"],
  ["/pinatas", "Pinatas"],
  ["/cookies", "Cookies"],
  ["/bundles", "Bundles"],
  ["/build-hamper", "Build a Hamper"],
  ["/gifting", "Gifting"],
  ["/b2b-gifting", "B2B Gifting"],
  ["/story", "Our Story"],
  ["/contact", "Contact"],
] as const;

const ANNOUNCE = [
  "∞ Taste The Infinity",
  "∞ Handcrafted in Katihar, Bihar",
  `${"∞"} ${SITE.promoCode} — ${SITE.promoPct}% off`,
  "∞ WhatsApp orders open",
  "∞ Bars ₹180 · Pinatas ₹100 se",
  "∞ ₹500+ par FREE delivery",
  "∞ Katihar same-day · bahar 7–9 din",
];

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { items, count, subtotal, add, setQty, remove } = useCart();
  const ui = useSiteUI();
  const catalog = useProducts();

  const [menuOpen, setMenuOpen] = useState(false);
  const [announceIdx, setAnnounceIdx] = useState(0);
  const [announceFade, setAnnounceFade] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [newsCode, setNewsCode] = useState(false);
  const [guideView, setGuideView] = useState<
    | { kind: "step"; key: string }
    | { kind: "rec"; rec: GuideRec }
  >({ kind: "step", key: "start" });
  const [promoDraft, setPromoDraft] = useState("");
  const guideInit = useRef(false);

  const siteProducts = useMemo(() => toSiteProducts(catalog), [catalog]);
  const byId = useMemo(() => {
    const m = new Map<string, (typeof siteProducts)[number]>();
    for (const p of siteProducts) m.set(p.id, p);
    return m;
  }, [siteProducts]);

  // Rotating announcement (respects reduced motion; pauses while tab hidden).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let fade: number | undefined;
    const id = window.setInterval(() => {
      setAnnounceFade(true);
      fade = window.setTimeout(() => {
        setAnnounceIdx((i) => (i + 1) % ANNOUNCE.length);
        setAnnounceFade(false);
      }, 400);
    }, 4200);
    return () => {
      window.clearInterval(id);
      if (fade) window.clearTimeout(fade);
    };
  }, []);

  // Close the mobile menu on route change.
  useEffect(() => {
    const t = window.setTimeout(() => setMenuOpen(false), 0);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Reveal-on-scroll: add `.in` to `.reveal` elements as they enter the viewport.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!els.length) return;
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => {
      if (!el.classList.contains("in")) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [pathname, guideView]);

  const t = ui.totals(subtotal);
  const toFree = SITE.freeDeliveryOver - t.payable;
  const pct = Math.min(100, Math.round((t.payable / SITE.freeDeliveryOver) * 100));

  const onMobileSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQ.trim();
    setMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const guideStep = guideView.kind === "step" ? GUIDE[guideView.key] : null;
  const guideProducts = siteProducts;

  const openGuideAtStart = () => {
    if (!guideInit.current) {
      guideInit.current = true;
      setGuideView({ kind: "step", key: "start" });
    }
    ui.openGuide();
  };

  return (
    <>
      {/* ── Announcement rotator ─────────────────────────────────────────── */}
      <div className="announce">
        <span
          id="announceText"
          style={{ opacity: announceFade ? 0 : 1, transition: "opacity .3s" }}
        >
          {ANNOUNCE[announceIdx]}
        </span>
      </div>

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header>
        <div className="wrap head">
          <Link className="logo" href="/" aria-label="AZESA Chocolates — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/logo.png" alt="Azesa — Taste The Infinity" />
          </Link>
          <nav className="main" id="mainNav" aria-label="Main">
            {NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={pathname === href ? "active" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="head-tools">
            <button
              className="icon-btn"
              type="button"
              aria-label="Search products"
              onClick={() => router.push("/shop?focus=search")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.8-3.8" />
              </svg>
            </button>
            <Link className="icon-btn account-btn-hide" href="/contact" aria-label="Account and order help">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 20c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5" />
              </svg>
            </Link>
            <Link className="icon-btn" href="/wishlist" aria-label="Wishlist">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20.5C6 16.5 3 13.3 3 9.6 3 6.9 5 5 7.5 5c1.7 0 3.4.9 4.5 2.4C13.1 5.9 14.8 5 16.5 5 19 5 21 6.9 21 9.6c0 3.7-3 6.9-9 10.9Z" />
              </svg>
              {Object.keys(ui.wishlist).length > 0 && (
                <span className="icon-count">{Object.keys(ui.wishlist).length}</span>
              )}
            </Link>
            <button className="cart-btn" type="button" aria-label="Open cart" onClick={ui.openCart}>
              Cart <span className="cart-count">{count}</span>
            </button>
            <button
              className="burger"
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              ☰
            </button>
          </div>
        </div>
        <div className="wrap mobile-search">
          <form role="search" onSubmit={onMobileSearch}>
            <input
              type="search"
              placeholder="Search for anything — mango, pinata, cookies…"
              aria-label="Search products"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
            />
            <button type="submit" aria-label="Search">
              Search
            </button>
          </form>
        </div>
        <nav className={`mobile-nav${menuOpen ? " open" : ""}`} aria-label="Mobile">
          <div className="mn-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/logo.png" alt="Azesa" />
            <button className="x" type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              ✕
            </button>
          </div>
          <Link href="/shop">Shop All</Link>
          <Link href="/shop">New Flavours</Link>
          <Link href="/bundles">Bundles &amp; Hampers · ₹500 se</Link>
          <Link href="/build-hamper">Build Your Own Hamper</Link>
          <Link href="/bars">Chocolate Bars</Link>
          <Link href="/pinatas">Chocolate Pinatas</Link>
          <Link href="/cookies">Cookies</Link>
          <Link href="/gifting">Gifting</Link>
          <Link href="/b2b-gifting">B2B Gifting</Link>
          <Link href="/story">Our Story</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/wishlist">Wishlist</Link>
          <div className="mn-foot">
            <p className="form-note" style={{ margin: 0 }}>
              My Account — accounts jald aa rahe hain, tab tak WhatsApp par baat karo.
            </p>
            <a
              className="btn btn-red"
              style={{ borderBottom: 0 }}
              href={waLink("Hi AZESA! I need help with my order / account.")}
              target="_blank"
              rel="noopener"
            >
              My Account · WhatsApp
            </a>
            <a
              className="btn btn-outline"
              style={{ borderBottom: 0 }}
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener"
            >
              Instagram @{SITE.instagram}
            </a>
          </div>
        </nav>
      </header>

      {/* ── Page content ─────────────────────────────────────────────────── */}
      <main id="view" tabIndex={-1}>
        {children}
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="foot-logo" src="/site/logo-foot.png" alt="Azesa — Taste The Infinity" />
              <p>
                Handcrafted chocolates, pinatas, cookies and custom gifting from Katihar, Bihar.
                AZESA — from a Sanskrit word meaning infinity. Since {SITE.founded}.
              </p>
              <p style={{ marginTop: "1rem" }}>
                <a
                  href={SITE.instagramUrl}
                  target="_blank"
                  rel="noopener"
                  style={{ display: "inline", fontWeight: 800, color: "var(--butter)" }}
                >
                  Instagram @{SITE.instagram}
                </a>{" "}
                &nbsp;·&nbsp; {SITE.domain}
              </p>
              <p style={{ marginTop: ".8rem", fontSize: ".88rem" }}>
                {SITE.address}
                <br />
                Open {SITE.hours}
                <br />
                FSSAI Licence No. {SITE.fssai}
              </p>
              <p style={{ marginTop: ".6rem" }}>
                <a
                  href={waLink("Hi AZESA! I have a question about your chocolates.")}
                  target="_blank"
                  rel="noopener"
                  style={{ display: "inline", fontWeight: 800, color: "#25d366" }}
                >
                  WhatsApp {SITE.whatsappDisplay}
                </a>
              </p>
            </div>
            <div>
              <h4>Shop</h4>
              <Link href="/shop">Shop All</Link>
              <Link href="/bars">Chocolate Bars</Link>
              <Link href="/pinatas">Chocolate Pinatas</Link>
              <Link href="/cookies">Cookies</Link>
              <Link href="/bundles">Bundles &amp; Hampers</Link>
              <Link href="/build-hamper">Build Your Own Hamper</Link>
              <Link href="/gifting">Gifting</Link>
              <Link href="/b2b-gifting">B2B Gifting</Link>
            </div>
            <div>
              <h4>AZESA</h4>
              <Link href="/story">Our Story</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/wishlist">Wishlist</Link>
              <button className="foot-link" type="button" onClick={openGuideAtStart}>
                Ask AZESAMAN
              </button>
            </div>
            <div>
              <h4>Support</h4>
              <Link href="/policies">Shipping &amp; Returns</Link>
              <Link href="/policies">Refund Policy</Link>
              <Link href="/policies">Privacy Policy</Link>
              <Link href="/policies">Terms</Link>
              <a
                href={waLink("Hi AZESA! I need help with my order / account.")}
                target="_blank"
                rel="noopener"
              >
                Track / order help
              </a>
            </div>
            <div>
              <h4>Stay in the loop</h4>
              <p style={{ marginBottom: "1rem" }}>
                New flavours, festive drops, first dibs.
              </p>
              <form
                className="news-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setNewsCode(true);
                  ui.toast(`Code unlocked: ${SITE.promoCode}`);
                }}
              >
                <input type="email" required placeholder="you@example.com" aria-label="Email address" />
                <button className="btn btn-gold" type="submit">
                  Join
                </button>
              </form>
              {newsCode && (
                <div className="code-reveal" style={{ display: "block" }}>
                  Welcome to the universe ∞ Your code: <b>{SITE.promoCode}</b> — {SITE.promoPct}% off,
                  apply in cart.
                </div>
              )}
            </div>
          </div>
          <div className="foot-bottom">
            <span>
              {`© ${SITE.year} AZESA Chocolates · Katihar, Bihar · Prices in INR. 15 products + 6 bundles & hampers · bars ₹180 · pinatas from ₹100 · hampers from ₹500. ₹500+ par FREE delivery · Katihar same-day · bahar 7–9 din.`}
            </span>
            <span className="serif-i">taste the infinity ∞</span>
          </div>
        </div>
      </footer>

      {/* ── Cart drawer ──────────────────────────────────────────────────── */}
      <div
        className={`overlay${ui.cartOpen ? " open" : ""}`}
        onClick={ui.closeCart}
        aria-hidden="true"
      />
      <aside
        className={`drawer${ui.cartOpen ? " open" : ""}`}
        aria-label="Shopping cart"
        aria-hidden={!ui.cartOpen}
      >
        <div className="drawer-head">
          <h3>Your cart</h3>
          <button className="x" type="button" aria-label="Close cart" onClick={ui.closeCart}>
            ✕
          </button>
        </div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/azesaman.png" alt="AZESAMAN" />
              <span className="serif">Cart khaali hai, dil bhara hai.</span>
              Biscoff pinata ₹130? Mango bar ₹180? Main suggest karu?
              <br />
              <br />
              <button className="btn btn-red" type="button" onClick={openGuideAtStart}>
                AZESAMAN, suggest karo
              </button>
              <br />
              <br />
              <Link className="btn btn-dark" href="/shop" onClick={ui.closeCart}>
                Shop bestsellers
              </Link>
            </div>
          ) : (
            <>
              <div className="freebar">
                {toFree > 0 ? (
                  <>
                    {INR(toFree)} aur add karo, <b>delivery FREE!</b>
                  </>
                ) : (
                  <>
                    ∞ <b>Delivery FREE</b> unlocked — Katihar same-day · bahar 7–9 din
                  </>
                )}
                <div className="progress">
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
              {items.map((item) => {
                const c = catalog.find((p) => p.id === item.id);
                if (!c) return null;
                const sp = byId.get(item.id) ?? toSiteProductLoose(c);
                const variant = sp.variants.find((v) => v.pack === item.pack) ?? sp.variants[0];
                const unit = variant.price;
                return (
                  <div className="cart-item" key={`${item.id}:${item.pack ?? ""}`}>
                    <div className="cart-thumb">
                      <Media p={sp} />
                    </div>
                    <div>
                      <b>{sp.name}</b>
                      <small>{variant.label}</small>
                      <span className="qty">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty(item.id, item.qty - 1, item.pack)}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => add(item.id, 1, item.pack)}
                        >
                          +
                        </button>
                      </span>{" "}
                      <button
                        className="remove"
                        type="button"
                        onClick={() => remove(item.id, item.pack)}
                      >
                        Remove
                      </button>
                    </div>
                    <span className="cart-price">{INR(unit * item.qty)}</span>
                  </div>
                );
              })}
            </>
          )}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <form
              className="promo"
              onSubmit={(e) => {
                e.preventDefault();
                ui.applyPromo(promoDraft);
              }}
            >
              <input
                placeholder="Try AZESA10"
                aria-label="Promo code"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
              />
              <button type="submit">Apply</button>
            </form>
            <div className="totals">
              <div>
                <span>Subtotal</span>
                <span>{INR(t.sub)}</span>
              </div>
              {t.discount > 0 && (
                <div className="save">
                  <span>
                    {SITE.promoCode} ({SITE.promoPct}% off)
                  </span>
                  <span>−{INR(t.discount)}</span>
                </div>
              )}
              <div>
                <span>Delivery</span>
                <span>{t.delivery === 0 ? <span className="free-badge">FREE</span> : INR(t.delivery)}</span>
              </div>
              <div className="grand">
                <span>Total</span>
                <span>{INR(t.total)}</span>
              </div>
              <div style={{ fontSize: ".8rem", color: "var(--muted)" }}>
                {t.delivery === 0
                  ? "₹500+ order — delivery bilkul FREE. Katihar same-day, bahar 7–9 din."
                  : "₹500+ par delivery FREE ho jayegi. Katihar same-day, bahar 7–9 din."}
              </div>
            </div>
            <Link
              className="btn btn-red"
              style={{ width: "100%" }}
              href="/cart"
              onClick={ui.closeCart}
            >
              Checkout →
            </Link>
            <p className="form-note" style={{ margin: ".65rem 0 0", textAlign: "center" }}>
              Secure checkout — UPI QR / PhonePe. Order summary aur payment yahin confirm hota hai.
              <br />
              FSSAI Lic. {SITE.fssai} · WhatsApp {SITE.whatsappDisplay}
            </p>
          </div>
        )}
      </aside>

      {/* ── AZESAMAN guide ───────────────────────────────────────────────── */}
      <div
        className={`guide-panel${ui.guideOpen ? " open" : ""}`}
        role="dialog"
        aria-label="AZESAMAN chocolate guide"
        aria-hidden={!ui.guideOpen}
      >
        <button className="guide-x" type="button" aria-label="Close AZESAMAN guide" onClick={ui.closeGuide}>
          ✕
        </button>
        <div className="guide-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/azesaman.png" alt="AZESAMAN" />
          <div>
            <b>AZESAMAN</b>
            <small>Your chocolate guide ∞</small>
          </div>
        </div>
        <div className="guide-body">
          {guideView.kind === "step" && guideStep && (
            <>
              <p className="guide-say" dangerouslySetInnerHTML={{ __html: guideStep.say }} />
              <div className="guide-opts">
                {guideStep.opts.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    className="guide-opt"
                    onClick={() => {
                      if (opt.goto) {
                        ui.closeGuide();
                        router.push(opt.goto);
                      } else if (opt.next) {
                        setGuideView({ kind: "step", key: opt.next });
                      } else if (opt.rec) {
                        setGuideView({ kind: "rec", rec: opt.rec });
                      }
                    }}
                  >
                    {opt.label}
                    {opt.sub ? <small>{opt.sub}</small> : null}
                  </button>
                ))}
              </div>
              {guideView.key !== "start" && (
                <button
                  type="button"
                  className="guide-back"
                  onClick={() => setGuideView({ kind: "step", key: "start" })}
                >
                  ← Shuru se batao
                </button>
              )}
            </>
          )}

          {guideView.kind === "rec" &&
            (() => {
              const rec = guideView.rec;
              const p = guideProducts.find((x) => x.id === rec.slug);
              if (!p) return null;
              const v = p.variants[rec.v] ?? p.variants[0];
              return (
                <>
                  <p className="guide-say" dangerouslySetInnerHTML={{ __html: rec.say }} />
                  <div className="guide-rec">
                    <div className="gr-media">
                      <Media p={p} />
                    </div>
                    <div>
                      <h4>{p.name}</h4>
                      <p>
                        {v.label} · {p.notes[0] ?? p.badge}
                      </p>
                      <span className="price">{INR(v.price)}</span>
                    </div>
                  </div>
                  <div className="guide-actions">
                    <button
                      type="button"
                      className="btn btn-red"
                      onClick={() => {
                        add(p.id, 1, v.pack);
                        ui.toast(`Added to cart — ${p.name} ∞`);
                        ui.closeGuide();
                        ui.openCart();
                      }}
                    >
                      Add to cart — {INR(v.price)}
                    </button>
                    <a
                      className="btn btn-outline"
                      style={{ borderColor: "#128c4a", color: "#128c4a" }}
                      target="_blank"
                      rel="noopener"
                      href={waLink(
                        `Hi AZESA! AZESAMAN ne suggest kiya: ${p.name} (${v.label}) — ${INR(v.price)}. Order karna hai.`
                      )}
                    >
                      WhatsApp par order karo
                    </a>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        ui.closeGuide();
                        router.push(`/shop/${p.id}`);
                      }}
                    >
                      Aur options dikhao
                    </button>
                    <button
                      type="button"
                      className="guide-back"
                      onClick={() => setGuideView({ kind: "step", key: "start" })}
                    >
                      ← Phir se guide karo
                    </button>
                  </div>
                </>
              );
            })()}
        </div>
      </div>

      <button
        className="guide-fab"
        type="button"
        aria-label="Ask AZESAMAN for help choosing chocolate"
        aria-expanded={ui.guideOpen}
        onClick={ui.guideOpen ? ui.closeGuide : openGuideAtStart}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/site/azesaman.png" alt="" />
        <span className="guide-fab-label">
          Confused?
          <br />
          <b>AZESAMAN</b>
        </span>
      </button>
      <a
        className="wa-fab"
        href="https://wa.me/918210557306?text=Hi%20AZESA!%20I%20have%20a%20question%20about%20your%20chocolates."
        target="_blank"
        rel="noopener"
        aria-label={`Chat with AZESA on WhatsApp, ${SITE.whatsappDisplay}`}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.3 7L4.6 28l6.3-1.6c1.6.9 3.3 1.3 5.1 1.3 6.6 0 12-5.3 12-11.9C28 8.3 22.6 3 16 3zm0 21.7c-1.6 0-3.2-.4-4.6-1.3l-.3-.2-3.4.9.9-3.3-.2-.3c-1-1.5-1.5-3.3-1.5-5.1C6.9 9.8 11 5.7 16 5.7s9.1 4.1 9.1 9.2-4.1 9.8-9.1 9.8zm5-7.3c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-2.3-1.1-3.8-2.5-4.7-4.2-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5v-.5c-.1-.1-.6-1.5-.8-2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.2-.2 3.9 1.1 2.1 2.6 3.9 4.7 5.1 1.6.9 2.2 1 3 .8.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3z" />
        </svg>
      </a>
    </>
  );
}

/** Shared review-card renderer used on home + PDP reviews contexts. */
export function IgReviewCard({ idx, dark = false }: { idx: number; dark?: boolean }) {
  const r = IG_REVIEWS[idx];
  if (!r) return null;
  return (
    <article className={`ig-card reveal${dark ? " dark" : ""}`}>
      <span className="ig-chip">{r.who === "Instagram customer review" ? "Instagram review" : r.who}</span>
      <p className="ig-about">{r.about}</p>
      <blockquote>“{r.quote}”</blockquote>
      <p className="ig-who">
        <a
          className="ig-watch"
          href={r.url}
          target="_blank"
          rel="noopener"
          aria-label={`Watch the Instagram highlight story — ${r.about} review`}
        >
          ▶ Watch the story
        </a>
      </p>
    </article>
  );
}
