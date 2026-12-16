import type { Metadata } from "next";
import { getProducts } from "@/server/catalog";
import { INR, SITE, toSiteAddons, waLink } from "@/lib/site";
import { B2B_GROUPS } from "@/lib/b2b";
import { B2bForm } from "@/components/site/Forms";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "B2B Gifting — Festive Hampers, Car-Delivery Gifts | AZESA Chocolates",
  description:
    "Handcrafted chocolate gifting for businesses — festive hampers, new-car delivery gifts, event treats and custom boxes. Tanishq, Mahakali Hyundai, PC Jeweller and 20+ brands.",
};

export default async function B2bGiftingPage() {
  const catalog = await getProducts();
  const addons = toSiteAddons(catalog);
  const addonPrice = (id: string) => addons.find((a) => a.id === id)?.price ?? 0;
  const wa = waLink("Hi AZESA, I want B2B gifting for my business.");

  const makes: { title: string; body: React.ReactNode }[] = [
    {
      title: "Festive & Diwali hampers",
      body: (
        <>
          <p>
            Diwali, Rakhi, Christmas — ready hampers se shuru karo, phir apne hisaab se customise
            karo.
          </p>
          <p className="b2b-price">Chhota Tohfa ₹500 · Mehfil ₹990 · Shaandaar ₹1,500</p>
          <p style={{ marginTop: ".6rem" }}>
            <a className="b2b-jump" href="#b2bEnquiry">
              Enquiry karo →
            </a>
          </p>
        </>
      ),
    },
    {
      title: "New-car delivery gifts",
      body: (
        <>
          <p>
            Mahakali Hyundai aur Maa Kamakhya Motors (Royal Enfield) ke saath official gifting
            partner — har nayi gaadi ke saath ek AZESA hamper.
          </p>
          <p style={{ marginTop: ".6rem" }}>
            <a className="b2b-jump" href="#b2bEnquiry">
              Enquiry karo →
            </a>
          </p>
        </>
      ),
    },
    {
      title: "Event & launch treats",
      body: (
        <>
          <p>
            Bike launch par cookies, marathon par treats, school event par sold-out stall — JM
            Honda, Mayfair Purnea Marathon aur GD Goenka ke saath ho chuka hai.
          </p>
          <p style={{ marginTop: ".6rem" }}>
            <a className="b2b-jump" href="#b2bEnquiry">
              Enquiry karo →
            </a>
          </p>
        </>
      ),
    },
    {
      title: "Custom hampers",
      body: (
        <>
          <p>
            Build Your Own Hamper — bars, cookies aur pinatas catalogue prices par, add-ons ke
            saath: Keychain {INR(addonPrice("addon-keychain"))}, Crochet Rose{" "}
            {INR(addonPrice("addon-crochet-rose"))}, Custom Photo {INR(addonPrice("addon-custom-photo"))}.
            Box: Cardboard {INR(addonPrice("box-cardboard"))} ya Wooden Aesthetic{" "}
            {INR(addonPrice("box-wooden"))}.
          </p>
          <p style={{ marginTop: ".6rem" }}>
            <a className="b2b-more" href="/build-hamper">
              Hamper banao →
            </a>
          </p>
        </>
      ),
    },
    {
      title: "Wedding & celebration favours",
      body: (
        <>
          <p>
            Shaadi, anniversary, celebration — chhote tohfe jo yaad rahein, aapki quantity ke
            hisaab se pack.
          </p>
          <p style={{ marginTop: ".6rem" }}>
            <a className="b2b-jump" href="#b2bEnquiry">
              Enquiry karo →
            </a>
          </p>
        </>
      ),
    },
  ];

  const steps = [
    ["1", "WhatsApp par enquiry", "Quantity, occasion aur city batao — form bharo ya seedha WhatsApp karo."],
    ["2", "Options + per-box quote", "Hum hamper options aur exact per-box quote bhejte hain."],
    ["3", "Customisation final", "Flavours, add-ons, box aur message — sab final, phir production shuru."],
    [
      "4",
      "Production & delivery",
      "Katihar mein ready stock same-day, pan-India 7–9 din. Bulk timelines enquiry par confirm hote hain.",
    ],
  ];

  return (
    <>
      <div className="cat-hero b2b-hero">
        <div className="wrap">
          <p className="eyebrow">B2B Gifting</p>
          <h1>
            GIFTS THAT CARRY <em>YOUR BRAND</em>
          </h1>
          <p>
            Handcrafted chocolate gifting for businesses — festive hampers, new-car delivery gifts,
            event treats and custom boxes. Made in Katihar, delivered across India.
          </p>
          <div className="b2b-ctas">
            <a className="btn btn-gold" href={wa} target="_blank" rel="noopener">
              B2B enquiry on WhatsApp
            </a>
            <a className="btn btn-ghost" href="#b2bBrands">
              Brands we&apos;ve worked with ↓
            </a>
          </div>
          <div className="b2b-chips">
            <span>
              <b>FSSAI</b> licensed
            </span>
            <span>
              <b>2,000+</b> orders
            </span>
            <span>
              <b>80</b> cities
            </span>
            <span>
              <b>10,000+</b> products
            </span>
          </div>
        </div>
      </div>

      <section id="b2bBrands">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Proof, not promises</p>
              <h2>
                Brands we&apos;ve <em>worked with</em>
              </h2>
            </div>
            <p className="lede">
              Jewellers, car &amp; bike dealerships, gyms, cafés, schools aur marathons — har
              collaboration humare Instagram par dekho, card par click karke.
            </p>
          </div>
          {B2B_GROUPS.map((g) => (
            <div className="b2b-group reveal" key={g.title}>
              <h3>{g.title}</h3>
              <div className="b2b-grid">
                {g.brands.map((b) => (
                  <a
                    className={`b2b-card ${g.cls}`}
                    href={b.url}
                    target="_blank"
                    rel="noopener"
                    aria-label={`See the ${b.name} collaboration on Instagram`}
                    key={b.name}
                  >
                    <span className="b2b-photo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.img} alt={`${b.name} × AZESA Chocolates`} loading="lazy" decoding="async" />
                    </span>
                    <span className="b2b-body">
                      <span className="wm">{b.name}</span>
                      <p>{b.note}</p>
                      <span className="b2b-go">See it on Instagram ↗</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="band-butter">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">For businesses</p>
              <h2>
                What we make <em>for businesses</em>
              </h2>
            </div>
            <p className="lede">
              Ready hampers se fully custom boxes tak — occasion batao, hum curate karte hain.
            </p>
          </div>
          <div className="how-grid reveal" style={{ marginTop: 0 }}>
            {makes.map((m) => (
              <div className="how" key={m.title}>
                <h3 style={{ marginTop: 0 }}>{m.title}</h3>
                {m.body}
              </div>
            ))}
          </div>
          <p className="b2b-bulk-note reveal">
            Bulk pricing for <b>50+ units</b> — exact per-box quote on enquiry.
          </p>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">Simple process</p>
              <h2>
                How it <em>works</em>
              </h2>
            </div>
          </div>
          <div className="b2b-steps reveal">
            {steps.map(([n, t, d]) => (
              <div className="how" key={n}>
                <b>{n}</b>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band-pink">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">B2B customer love</p>
              <h2>
                Dil se bola, <em>business ne</em>
              </h2>
            </div>
          </div>
          <article className="card quote-card b2b-quote reveal">
            <span className="qmark" aria-hidden="true">
              “
            </span>
            <blockquote>
              Ordered 200 boxes for Diwali gifting at our dealership. Every box was perfect. Our
              clients were genuinely impressed.
            </blockquote>
            <p className="who">
              <b>Rajan M.</b>
              <br />
              <small>Tanishq, Patna · 200 Diwali boxes</small>
            </p>
          </article>
        </div>
      </section>

      <section id="b2bEnquiry" style={{ background: "var(--cream)", borderTop: "1.5px solid var(--ink)" }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">B2B enquiry</p>
              <h2>
                Let&apos;s plan your <em>gifting</em>
              </h2>
            </div>
            <p className="lede">
              Form submit karte hi WhatsApp khulega — enquiry message ready milega, bas Send dabana
              hai. Summary yahi page par bhi dikhegi, copy ya download kar sakte ho. Koi fake
              submission nahi — baat seedha AZESA se WhatsApp par hoti hai.
            </p>
          </div>
          <div className="b2b-form-wrap">
            <B2bForm />
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">B2B FAQ</p>
              <h2>
                Sawaal? <em>Jawaab yahan</em>
              </h2>
            </div>
          </div>
          <div className="b2b-faq reveal">
            <details>
              <summary>Minimum quantity kitni hai?</summary>
              <p>
                Bulk pricing 50+ units par milta hai — exact per-box quote enquiry par. Usse kam
                quantity chahiye toh ready hampers aur bundles shop se le sakte ho, ya WhatsApp par
                poochho.
              </p>
            </details>
            <details>
              <summary>Customisation kya-kya ho sakta hai?</summary>
              <p>
                Hamper ke andar ke flavours aur items, keychain / crochet rose / custom photo
                add-ons, cardboard ya wooden box, aur aapka message — ye sab customise hota hai.
                Apne brand ke liye kuch khaas chahiye toh enquiry mein batao; jo possible hoga, saaf
                bata denge.
              </p>
            </details>
            <details>
              <summary>Delivery kahan aur kitne din mein hoti hai?</summary>
              <p>
                Katihar mein ready stock same-day milta hai; Katihar ke bahar pan-India delivery
                7–9 din leti hai. Bulk orders ka timeline quantity ke hisaab se enquiry par confirm
                hota hai, delivery terms quote ke saath.
              </p>
            </details>
            <details>
              <summary>Payment kaise hoga?</summary>
              <p>
                Payment terms WhatsApp par confirm hote hain — quote final hote hi payment details
                wahi share karte hain. Ready hampers website par UPI ya PhonePe se bhi pay ho sakte
                hain.
              </p>
            </details>
            <details>
              <summary>Samples mil sakte hain?</summary>
              <p>
                WhatsApp par poochho — occasion aur quantity batao, sample ke options wahi bata
                denge.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="band-dark">
        <div className="wrap">
          <p className="eyebrow">B2B Gifting</p>
          <h2>
            Your brand. Our chocolate. <em>One unforgettable gift.</em>
          </h2>
          <p className="lede">
            Festive season ho ya car delivery, launch ho ya shaadi — AZESA ko apne brand ki mithaas
            banne do.
          </p>
          <div className="cta-row">
            <a className="btn btn-gold" href={wa} target="_blank" rel="noopener">
              B2B enquiry on WhatsApp
            </a>
          </div>
          <p style={{ textAlign: "center", marginTop: "1.3rem" }}>
            <a className="b2b-phone" href={wa} target="_blank" rel="noopener">
              {SITE.whatsappDisplay}
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
