"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import {
  BAR_SLUGS,
  BUNDLE_INSIDE,
  CAT_LABEL,
  GUIDE,
  IG_REVIEWS,
  IG_STORY,
  INR,
  SITE,
  TESTIMONIALS,
  waLink,
  type SiteAddon,
  type SiteProduct,
} from "@/lib/site";
import ProductCard from "@/components/site/ProductCard";
import HamperBuilder from "@/components/site/HamperBuilder";
import Lab, { Marquee } from "@/components/site/Lab";
import { PackArt } from "@/components/site/PackArt";

const PICKER_TABS: [string, string][] = [
  ["bars", "Bars · ₹180"],
  ["pinatas", "Pinatas · from ₹100"],
  ["cookies", "Cookies · from ₹150"],
];

const EXPERIENCES = [
  {
    href: "/bars",
    img: "/site/hero-mango.jpg",
    alt: "Azesa Mango Dark Chocolate",
    pos: "50% 40%",
    title: "Small Bars. Infinite Stories.",
    desc: "Seven bars at ₹180 each — dark, milk and white chocolate, from Mango to Thandai.",
    go: "Explore bars →",
  },
  {
    href: "/pinatas",
    img: "/site/biscoff-boxes.jpg",
    alt: "Azesa Biscoff Pinata heart on red boxes",
    pos: "50% 45%",
    title: "BREAK INTO HAPPINESS.",
    desc: "Chocolate pinatas you crack open, from ₹100 a piece. Cookie & Cream, Biscoff, Kunafa and Strawberry Tiramisu.",
    go: "Explore pinatas →",
  },
];

const REELS: { id: string; tag: string; sub: string; v?: number; url?: string }[] = [
  { id: "mango", tag: "Mango season", sub: "Dark chocolate · ₹180" },
  { id: "biscoff", tag: "Break into happiness", sub: "Milk chocolate · ₹130" },
  { id: "kunafa-pinata", tag: "Kunafa craze", sub: "Pistachio + vermicelli · ₹150", url: IG_REVIEWS[3]?.url },
  { id: "thandai", tag: "Thandai twist", sub: "White chocolate · ₹180" },
  { id: "love-cookies", tag: "Ghee wala pyaar", sub: "Jar of 6 · ₹160", url: IG_REVIEWS[0]?.url },
  { id: "strawberry-tiramisu", tag: "Pack of 5, save ₹150", sub: "Milk chocolate · Pack of 5", v: 1 },
];

const COLLABS = [
  "Tanishq Jewellery",
  "Lakshmi Jewellers Katihar",
  "Gahna Jewellers Purnia",
  "Gopal Soni Jewellers",
  "JM Honda Katihar",
  "CN Motors Purnea",
  "Brajesh Automobile",
  "Vajra Gym",
  "Hyundai",
  "GD Goenka — sold-out event",
  "Mayfair Purnea Marathon",
];

const GIFTS = ["biscoff", "strawberry-tiramisu", "kunafa-pinata", "mango", "love-cookies", "cookie-pinata"];

export default function HomeClient({
  products,
  addons,
}: {
  products: SiteProduct[];
  addons: SiteAddon[];
}) {
  const { add } = useCart();
  const ui = useSiteUI();
  const [tab, setTab] = useState("bars");
  const [clubCode, setClubCode] = useState<string | null>(null);
  const [clubEmail, setClubEmail] = useState("");
  const pickerRow = useRef<HTMLDivElement>(null);
  const momentsRow = useRef<HTMLDivElement>(null);

  const byId = new Map(products.map((p) => [p.id, p]));
  const all = products;

  // While the guide is open, freeze the page behind it (matches the static design).
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle("guide-open", ui.guideOpen || ui.cartOpen);
    return () => document.body.classList.remove("guide-open");
  }, [ui.guideOpen, ui.cartOpen]);

  const scrollRow = (el: HTMLDivElement | null, dir: number) => {
    el?.scrollBy({
      left: dir * Math.min((el?.clientWidth ?? 0) * 0.85, 620),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const six = BAR_SLUGS.map((id) => byId.get(id)).filter(Boolean) as SiteProduct[];
  const bundles = all.filter((p) => p.cat === "bundles");
  const mango = byId.get("mango");

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>
              TASTE THE <em>INFINITY.</em>
            </h1>
            <p>
              Not just chocolate. A little universe of flavours, crafted in Katihar, Bihar to make
              ordinary moments extraordinary.
            </p>
            <div className="hero-ctas">
              <Link className="btn btn-gold" href="/shop">
                Explore Chocolates
              </Link>
              <Link className="btn btn-ghost" href="/story">
                Our Story
              </Link>
            </div>
            <nav className="hero-quick" aria-label="Shop by price">
              <Link href="/bars">
                Bars <b>₹180</b>
              </Link>
              <Link href="/pinatas">
                Pinatas <b>₹100 se</b>
              </Link>
              <Link href="/bundles">
                Hampers <b>₹500 se</b>
              </Link>
            </nav>
            <p className="hero-meta">
              AZESA = infinity · Since {SITE.founded} · Katihar · ₹500+ FREE delivery
            </p>
          </div>
          <div className="hero-art">
            <div className="hero-ring" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-arch"
              src="/site/hero-mango.jpg"
              alt="Azesa Mango Dark Chocolate box styled with fresh mangoes"
              fetchPriority="high"
              decoding="async"
              style={{ objectPosition: "50% 38%" }}
            />
            <button
              className="hero-say"
              type="button"
              aria-label="Ask AZESAMAN for help choosing"
              onClick={ui.openGuide}
            >
              Main hoon <b>AZESAMAN</b> — confused ho toh bas mujhe bulao, main guide karunga!
            </button>
            {mango && (
              <div className="hero-shop">
                <div>
                  <small>Signature bar</small>
                  <b>{mango.name} · {INR(mango.variants[0].price)}</b>
                </div>
                <button
                  className="add"
                  type="button"
                  aria-label={`Add ${mango.name} to cart, ${INR(mango.variants[0].price)}`}
                  onClick={() => {
                    add(mango.id, 1);
                    ui.toast(`Added to cart — ${mango.name} ∞`);
                  }}
                >
                  Add +
                </button>
              </div>
            )}
            <button
              className="hero-mascot"
              type="button"
              aria-label="Ask AZESAMAN for help choosing"
              onClick={ui.openGuide}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/azesaman.png" alt="AZESAMAN, the Azesa chocolate-bar superhero chef" />
            </button>
          </div>
        </div>
      </div>

      {/* ── TRUST ────────────────────────────────────────────────────────── */}
      <div className="trust">
        <div className="wrap trust-in">
          {[
            ["Handcrafted in Katihar", "Extraordinary chocolate from a small Indian city — since 2021."],
            ["₹500+ par FREE delivery", "Katihar mein same-day · Katihar ke bahar 7–9 din."],
            ["Custom gifting", "Hampers, personalised boxes, corporate & wedding favours."],
            ["AZESAMAN approved", "Confused kya lu? Our superhero chef guides every pick."],
          ].map(([t, s]) => (
            <div key={t}>
              <span className="ic">∞</span>
              <div>
                <b>{t}</b>
                <small>{s}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SEASONAL ─────────────────────────────────────────────────────── */}
      <section className="seasonal">
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow" style={{ color: "var(--butter)" }}>
              Christmas &amp; New Year gifting
            </p>
            <h2>
              Gift a little <em>infinity</em> this season
            </h2>
            <p className="lede" style={{ color: "#f0e0c2" }}>
              Pinata packs to break open together, bars at ₹180 for every stocking, cookie jars made
              with ghee — festive gifting, AZESA style. ₹500+ orders par delivery FREE. Custom
              hampers on WhatsApp.
            </p>
            <p style={{ marginTop: "1.8rem", display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
              <Link className="btn btn-gold" href="/gifting">
                Shop festive gifting
              </Link>
              <Link className="btn btn-ghost" href="/build-hamper">
                Build your own hamper
              </Link>
            </p>
          </div>
          <div className="seasonal-img reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/biscoff-boxes.jpg"
              alt="Azesa Biscoff Pinata gift boxes"
              style={{ objectPosition: "50% 45%" }}
              loading="lazy"
              decoding="async"
            />
            <span className="limited-badge">{SITE.seasonalBadge}</span>
            <div className="snow" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: `${4 + i * 7}%`,
                    top: `${(i * 13) % 30}%`,
                    animationDelay: `${i * 0.45}s`,
                  }}
                >
                  ❄
                </i>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PICKER ───────────────────────────────────────────────────────── */}
      <section style={{ paddingBottom: "1rem" }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Flavour picker</p>
              <h2>
                Pick your <em>infinity.</em>
              </h2>
            </div>
            <p className="lede">
              Bars ₹180 · pinatas ₹100 se · cookies ₹150 se. Category chuno, flavour chuno.
            </p>
          </div>
          <div className="picker-tabs" role="group" aria-label="Pick a category">
            {PICKER_TABS.map(([key, label]) => (
              <button
                key={key}
                className="chip"
                type="button"
                aria-pressed={tab === key}
                onClick={() => {
                  setTab(key);
                  if (pickerRow.current) pickerRow.current.scrollLeft = 0;
                }}
              >
                {label}
              </button>
            ))}
            <span className="row-controls">
              <button
                type="button"
                className="row-btn"
                aria-label="Scroll flavours back"
                onClick={() => scrollRow(pickerRow.current, -1)}
              >
                ←
              </button>
              <button
                type="button"
                className="row-btn"
                aria-label="Scroll flavours forward"
                onClick={() => scrollRow(pickerRow.current, 1)}
              >
                →
              </button>
            </span>
          </div>
          <div className="scroll-row" ref={pickerRow}>
            {all
              .filter((p) => p.cat === tab)
              .map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
          </div>
        </div>
      </section>

      {/* ── ZUBANI ───────────────────────────────────────────────────────── */}
      <section className="zubani">
        <div className="wrap">
          <div className="zubani-head reveal">
            <div>
              <p className="eyebrow">Logon ki zubani · Customer Love</p>
              <h2>
                Maine nahi bola. <em>Logon ne bola hai.</em>
              </h2>
              <p className="lede">
                Instagram highlights se uthaye hue real customer reviews — unke apne shabdon mein,
                har card apni highlight story se juda hai.
              </p>
            </div>
            <div className="azesaman-say">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/azesaman.png" alt="AZESAMAN" />
              <button type="button" aria-label="Ask AZESAMAN for help choosing" onClick={ui.openGuide}>
                Main hoon <b>AZESAMAN</b> — ye reviews maine nahi likhe, logon ne khud bole hain.
                Confused ho toh main guide karunga!
              </button>
            </div>
          </div>
          <div className="ig-grid">
            {IG_REVIEWS.map((r, i) => (
              <article className="ig-card reveal" key={i}>
                <span className="ig-chip">
                  {r.who === "Instagram customer review" ? "Instagram review" : r.who}
                </span>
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
            ))}
            <article className="ig-card dark reveal">
              <span className="ig-chip">Instagram story</span>
              <span className="ig-inf" aria-hidden="true">
                ∞
              </span>
              <h4>{IG_STORY.name}</h4>
              <p>{IG_STORY.about}</p>
              <p className="ig-who">
                <a className="ig-watch" href={IG_STORY.url} target="_blank" rel="noopener">
                  ▶ Watch the story
                </a>
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ── BUNDLES ──────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--cream)", borderBlock: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Bundles &amp; hampers</p>
              <h2>
                Ready to gift. <em>Priced honestly.</em>
              </h2>
            </div>
            <p className="lede">
              Har bundle = andar ki cheezon ka seedha total. Chhota Tohfa ₹500 = delivery FREE!
            </p>
          </div>
          <div className="grid grid3">
            {bundles.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <p
            style={{
              textAlign: "center",
              marginTop: "2rem",
              display: "flex",
              gap: ".7rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link className="btn btn-dark" href="/bundles">
              All bundles &amp; hampers
            </Link>
            <Link className="btn btn-outline" href="/build-hamper">
              Ya apna hamper banao
            </Link>
          </p>
        </div>
      </section>

      {/* ── EXPERIENCE ───────────────────────────────────────────────────── */}
      <section>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Shop by experience</p>
              <h2>
                Pick your <em>pleasure</em>
              </h2>
            </div>
            <p className="lede">
              Three worlds, one universe. Bars to savour, pinatas to break, cookies to crunch.
            </p>
          </div>
          <div className="exp-grid">
            {EXPERIENCES.map((e) => (
              <Link className="exp reveal" href={e.href} key={e.href}>
                <div className="exp-art">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={e.img}
                    alt={e.alt}
                    style={{ objectPosition: e.pos }}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="exp-body">
                  <h3>{e.title}</h3>
                  <p>{e.desc}</p>
                  <span className="go">{e.go}</span>
                </div>
              </Link>
            ))}
            <Link className="exp reveal" href="/cookies">
              <div className="exp-art">
                {(() => {
                  const love = byId.get("love-cookies");
                  return love ? <PackArt p={love} /> : <div className="pack-art" />;
                })()}
              </div>
              <div className="exp-body">
                <h3>A LITTLE CRUNCH OF JOY.</h3>
                <p>
                  Chocochip, Love Cookies made with ghee, Coffee Berry Gud and Makhana — from ₹150.
                </p>
                <span className="go">Explore cookies →</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── MOMENTS ──────────────────────────────────────────────────────── */}
      <section className="moments">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow" style={{ color: "var(--butter)" }}>
                AZESA Moments
              </p>
              <h2>
                Watch it. <em>Crave it.</em> Cart it.
              </h2>
            </div>
            <p className="lede">
              Reel-style moments from the AZESA universe — tap play for Instagram, or add the
              featured treat straight to cart.
            </p>
          </div>
          <div className="picker-tabs" style={{ marginBottom: ".9rem" }}>
            <span className="row-controls" style={{ marginLeft: 0 }}>
              <button
                type="button"
                className="row-btn"
                aria-label="Scroll moments back"
                onClick={() => scrollRow(momentsRow.current, -1)}
              >
                ←
              </button>
              <button
                type="button"
                className="row-btn"
                aria-label="Scroll moments forward"
                onClick={() => scrollRow(momentsRow.current, 1)}
              >
                →
              </button>
            </span>
          </div>
          <div
            className="scroll-row"
            ref={momentsRow}
            style={{ gridAutoColumns: "minmax(215px,250px)" }}
          >
            {REELS.map((r) => {
              const p = byId.get(r.id);
              if (!p) return null;
              const v = p.variants[r.v ?? 0] ?? p.variants[0];
              return (
                <article className="reel" key={r.id}>
                  <a
                    className="reel-media"
                    href={r.url || SITE.instagramUrl}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${r.url ? "Watch the Instagram highlight story" : "AZESA on Instagram"} — ${r.tag}`}
                  >
                    {p.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.img} alt={p.name} loading="lazy" decoding="async" />
                    ) : (
                      <PackArt p={p} />
                    )}
                    <span className="reel-tag">{r.tag}</span>
                    <span className="reel-play">
                      <span>▶</span>
                    </span>
                  </a>
                  <div className="reel-body">
                    <b>{p.name}</b>
                    <small>{r.sub}</small>
                    <button
                      className="add"
                      type="button"
                      aria-label={`Add ${p.name} — ${v.label} to cart, ${INR(v.price)}`}
                      onClick={() => {
                        add(p.id, 1, v.pack);
                        ui.toast(`Added to cart — ${p.name} ∞`);
                      }}
                    >
                      Add to Cart — {INR(v.price)}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p style={{ textAlign: "center" }}>
            <a className="btn btn-gold" href={SITE.instagramUrl} target="_blank" rel="noopener">
              Follow @{SITE.instagram} ↗
            </a>
          </p>
        </div>
      </section>

      {/* ── HAMPER BUILDER ───────────────────────────────────────────────── */}
      <HamperBuilder products={products} addons={addons} />

      {/* ── BAND DARK ────────────────────────────────────────────────────── */}
      <section className="band-dark">
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow" style={{ color: "var(--butter)" }}>
              The AZESA universe
            </p>
            <h2>
              Born from an obsession. <em>Built without limits.</em>
            </h2>
            <p className="lede">
              AZESA comes from a Sanskrit word meaning infinity — because one flavour, one box, one
              moment was never going to be enough. Every chocolate is an experience. Every flavour
              tells a story. Every box is something worth remembering.
            </p>
            <div className="stats">
              <div>
                <b>2021</b>
                <span>founded in Katihar, Bihar</span>
              </div>
              <div>
                <b>∞</b>
                <span>flavours to imagine</span>
              </div>
              <div>
                <b>7</b>
                <span>bars at ₹180 each</span>
              </div>
            </div>
            <p style={{ marginTop: "2rem" }}>
              <Link className="btn btn-gold" href="/story">
                Read our story
              </Link>
            </p>
          </div>
          <div className="reveal">
            <div className="pano" aria-label="The seven AZESA bars">
              {six.map((p) => (
                <Link href={`/shop/${p.id}`} aria-label={p.name} key={p.id}>
                  <PackArt p={p} note={false} />
                </Link>
              ))}
            </div>
            <p
              className="form-note"
              style={{ color: "#e8d5ba", marginTop: ".9rem", textAlign: "center" }}
            >
              Seven bars, ₹180 each. Collect the universe.
            </p>
          </div>
        </div>
      </section>

      {/* ── WRAPPED ──────────────────────────────────────────────────────── */}
      <section>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">AZESA Wrapped 2026</p>
              <h2>
                Chhota sheher. <em>Bade numbers.</em>
              </h2>
            </div>
            <p className="lede">
              AZESA ke apne Wrapped 2026 numbers — Katihar se shuru hua safar, ab desh bhar ke
              celebrations tak.
            </p>
          </div>
          <div className="wrapped reveal">
            <div>
              <b>2,000+</b>
              <span>orders in AZESA Wrapped 2026</span>
            </div>
            <div>
              <b>80</b>
              <span>cities reached</span>
            </div>
            <div>
              <b>10,000+</b>
              <span>products made &amp; shared</span>
            </div>
          </div>
          <p className="eyebrow" style={{ marginTop: "2.4rem" }}>
            Collaborations &amp; celebrations
          </p>
          <h2 style={{ fontSize: "clamp(1.8rem,3.6vw,2.6rem)" }}>
            Jewellers se marathons tak — <em>AZESA har jagah</em>
          </h2>
          <div className="collab-chips reveal">
            {COLLABS.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <p className="lede" style={{ marginTop: "1.2rem" }}>
            Businesses AZESA has served include <b>Hyundai</b> and <b>Tanishq</b> — corporate
            gifting, dealership celebrations aur festive boxes ke saath.
          </p>
          <p className="bundle-note" style={{ marginTop: "1.1rem" }}>
            Celebrations ki jhalak{" "}
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener"
              style={{ fontWeight: 800, color: "var(--red)" }}
            >
              Instagram @{SITE.instagram}
            </a>{" "}
            par dekho. Apne brand/event ke liye custom gifting chahiye?{" "}
            <Link href="/b2b-gifting" style={{ fontWeight: 800, color: "var(--red)" }}>
              B2B Gifting page
            </Link>{" "}
            se enquiry bhejo.
          </p>
        </div>
      </section>

      {/* ── CLUB ─────────────────────────────────────────────────────────── */}
      <section className="club">
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow" style={{ color: "var(--butter)" }}>
              Infinity Club · Coming Soon
            </p>
            <h2>
              Chocolate, <em>every month.</em>
            </h2>
            <p className="lede">
              Infinity Club abhi ban raha hai — koi subscription checkout nahi, sirf waitlist.
              Naam likhwao, launch par sabse pehle khabar aur subscriber pricing milegi.
            </p>
          </div>
          <div className="club-card reveal">
            <span className="tbc" style={{ borderStyle: "solid" }}>
              Coming Soon · Waitlist open
            </span>
            <ul>
              <li>Planned: delivery every 30 days</li>
              <li>Planned: pause or cancel anytime</li>
              <li>Planned: exclusive subscriber pricing</li>
              <li>Waitlist members ko launch ki pehli khabar</li>
            </ul>
            <a
              className="btn btn-gold"
              style={{ width: "100%" }}
              href={waLink("Hi AZESA! Please add me to the Infinity Club waitlist.")}
              target="_blank"
              rel="noopener"
            >
              Join waitlist on WhatsApp
            </a>
            <form
              className="news-form"
              style={{ marginTop: ".8rem" }}
              onSubmit={(e) => {
                e.preventDefault();
                setClubCode(`Waitlist mein naam likh liya ∞ Launch par email aayega. Tab tak code: ${SITE.promoCode}`);
                ui.toast("Infinity Club waitlist — done ∞");
              }}
            >
              <input
                type="email"
                required
                placeholder="ya email chhodo"
                aria-label="Email for Infinity Club waitlist"
                value={clubEmail}
                onChange={(e) => setClubEmail(e.target.value)}
              />
              <button className="btn btn-ghost" type="submit">
                Notify me
              </button>
            </form>
            {clubCode && (
              <div className="code-reveal" style={{ display: "block" }}>
                {clubCode}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── GIFTING BAND ─────────────────────────────────────────────────── */}
      <section className="band-pink">
        <div className="wrap split">
          <div className="split-img reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/biscoff-boxes.jpg"
              alt="Azesa Biscoff Pinata gift boxes"
              style={{ objectPosition: "50% 45%" }}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="reveal">
            <p className="eyebrow">Gifting</p>
            <h2>
              GIVE SOMETHING <em>THEY WON&apos;T FORGET.</em>
            </h2>
            <p className="lede">
              Custom hampers, personalised boxes, corporate gifting, wedding favours and festive
              collections — with AZESA&apos;s customised packaging experience for brands and
              businesses.
            </p>
            <p style={{ marginTop: "1.8rem", display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
              <Link className="btn btn-red" href="/build-hamper">
                Build your own hamper
              </Link>
              <Link className="btn btn-outline" href="/gifting">
                Gifting ideas dekho
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ── B2B TEASER ───────────────────────────────────────────────────── */}
      <section className="band-butter">
        <div className="wrap">
          <p className="eyebrow">B2B Gifting</p>
          <h2>
            Tanishq se Hyundai tak — <em>brands trust AZESA</em>
          </h2>
          <p className="lede">
            Festive hampers, new-car delivery gifts, event treats aur custom boxes — jewellers,
            dealerships, gyms aur schools ke saath kaam ho chuka hai. Bulk pricing 50+ units par,
            exact per-box quote enquiry par.
          </p>
          <div className="cta-row">
            <Link className="btn btn-red" href="/b2b-gifting">
              B2B Gifting dekho
            </Link>
            <a
              className="btn btn-outline"
              target="_blank"
              rel="noopener"
              href={waLink("Hi AZESA, I want B2B gifting for my business.")}
            >
              B2B enquiry on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Customer love</p>
              <h2>
                Dil se bola, <em>customers ne</em>
              </h2>
            </div>
            <p className="lede">
              Real words from real AZESA moments — Mumbai se Patna, Bengaluru se Delhi tak.
            </p>
          </div>
          <div className="grid">
            {TESTIMONIALS.map((t) => (
              <article className="card quote-card" key={t.name}>
                <span className="qmark" aria-hidden="true">
                  “
                </span>
                <blockquote>{t.quote}</blockquote>
                <p className="who">
                  <b>{t.name}</b>
                  <br />
                  <small>{t.place}</small>
                </p>
              </article>
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: "2rem" }}>
            <a
              className="btn btn-dark"
              target="_blank"
              rel="noopener"
              href={waLink("Hi AZESA! I want to share my AZESA moment — my review:")}
            >
              Share your AZESA moment
            </a>
          </p>
        </div>
      </section>

      {/* ── LAB + MARQUEE ────────────────────────────────────────────────── */}
      <Lab />
      <Marquee />
    </>
  );
}

/** Exposed for the /gifting page (gift picks grid, same ordering as the static build). */
export const GIFT_PICKS = GIFTS;

/** Guide top-level keys referenced by unit checks. */
export const GUIDE_KEYS = Object.keys(GUIDE);
export const KNOWN_CATS = Object.values(CAT_LABEL);
export const BUNDLE_MAP_IDS = Object.keys(BUNDLE_INSIDE);
