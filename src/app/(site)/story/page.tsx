import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { GuideOpenLink } from "@/components/site/Forms";

export const metadata: Metadata = {
  title: "Our Story — AZESA Chocolates, Katihar Bihar",
  description:
    "AZESA is derived from a Sanskrit word meaning infinity. Founded in 2021 in Katihar, Bihar by Aadarsh Kumar — a B.Sc. Chemistry graduate applying crystal-structure science to chocolate.",
};

export default function StoryPage() {
  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Our story
          </p>
          <h1>
            Some brands begin with a business plan. <em>AZESA began with an obsession.</em>
          </h1>
        </div>
      </div>

      <section>
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow">Katihar, Bihar · Since {SITE.founded}</p>
            <h2>
              Extraordinary ideas can come from <em>anywhere.</em>
            </h2>
            <p className="lede">
              AZESA is derived from a Sanskrit word meaning infinity — and that is exactly how it
              started: an experiment with chocolate that refused to stay small. What began as
              curiosity became a creative chocolate brand built in Katihar, Bihar, challenging the
              idea that premium chocolate only comes from metros.
            </p>
            <p className="lede">
              Handcrafted chocolates. Unconventional flavours. Distinctive, collectible packaging.
              Memorable gifting. Seven bars at ₹180, pinatas you break into happiness from ₹100,
              cookies with honest ingredients — and AZESAMAN, our superhero chef, guiding every
              pick.
            </p>
            <p className="lede">
              Every chocolate is an experience. Every flavour tells a story. Every box is something
              worth remembering. We experiment, we create, we push boundaries — that is the infinity
              we taste.
            </p>
            <p className="lede">
              <b style={{ color: "var(--ink)" }}>Founder Aadarsh Kumar</b> is a B.Sc. Chemistry
              graduate who applies crystal-structure science to chocolate making — temper, texture
              aur snap ke peeche proper chemistry hai. Katihar ki galiyon se 2021 mein shuru hua
              experiment aaj 80 shehron tak gaya hai (AZESA Wrapped 2026).
            </p>
            <div className="love-card" style={{ textAlign: "left", padding: "1.4rem 1.6rem", marginTop: "1.6rem" }}>
              <p style={{ margin: 0, maxWidth: "none" }}>
                <span className="serif-i" style={{ color: "var(--red)", fontSize: "1.5rem" }}>
                  “As not seen on Shark Tank India.”
                </span>
                <br />
                <small style={{ color: "var(--muted)" }}>
                  — AZESA ki apni hasi-mazaak wali line. Tank mein nahi gaye, dilon mein gaye hain.
                </small>
              </p>
            </div>
            <div className="stats" style={{ marginTop: "2rem" }}>
              <div>
                <b style={{ color: "var(--red)" }}>2021</b>
                <span style={{ color: "var(--muted)" }}>founded</span>
              </div>
              <div>
                <b style={{ color: "var(--red)" }}>∞</b>
                <span style={{ color: "var(--muted)" }}>Sanskrit for infinity</span>
              </div>
              <div>
                <b style={{ color: "var(--red)" }}>Katihar</b>
                <span style={{ color: "var(--muted)" }}>Bihar, India</span>
              </div>
            </div>
            <p style={{ marginTop: "2rem" }}>
              <Link className="btn btn-red" href="/shop">
                Taste the infinity
              </Link>
            </p>
          </div>
          <div className="reveal">
            <div className="split-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/site/hero-mango.jpg"
                alt="Azesa Mango Dark Chocolate"
                style={{ objectPosition: "50% 42%" }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1.4rem" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/azesaman.png" alt="AZESAMAN mascot" style={{ width: 110 }} />
              <p style={{ lineHeight: 1.7, color: "var(--muted)", margin: 0 }}>
                <b style={{ color: "var(--ink)" }}>Meet AZESAMAN</b> — chocolate-bar superhero,
                chef, and your guide. Jab bhi confused ho kya lu, woh appear hoke options deta hai.{" "}
                <GuideOpenLink label="Abhi bulao →" />
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
