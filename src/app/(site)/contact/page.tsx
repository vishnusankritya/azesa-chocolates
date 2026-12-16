import type { Metadata } from "next";
import { SITE, waLink } from "@/lib/site";
import { ContactForm } from "@/components/site/Forms";

export const metadata: Metadata = {
  title: "Contact — AZESA Chocolates, Katihar Bihar",
  description:
    "Orders, gifting, bulk, ya bas chocolate ki baatein — WhatsApp, Instagram @azesa_chocolates, ya form se message bhejo. Katihar, Bihar se, poore India ke liye.",
};

export default function ContactPage() {
  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Contact
          </p>
          <h1>
            Baat karo <em>AZESA se</em>
          </h1>
          <p>
            Orders, gifting, bulk, ya bas chocolate ki baatein — Katihar, Bihar se, poore India ke
            liye.
          </p>
        </div>
      </div>

      <section>
        <div className="wrap split">
          <div>
            <p className="eyebrow">Reach us</p>
            <h2>
              We reply like <em>humans</em>
            </h2>
            <div className="how-grid" style={{ gridTemplateColumns: "minmax(0,1fr)", marginTop: "1.6rem" }}>
              <div className="how">
                <h3 style={{ marginTop: 0 }}>Instagram</h3>
                <p>
                  <a
                    href={SITE.instagramUrl}
                    target="_blank"
                    rel="noopener"
                    style={{ fontWeight: 800, color: "var(--red)" }}
                  >
                    @{SITE.instagram} ↗
                  </a>{" "}
                  — DM open hai.
                </p>
              </div>
              <div className="how">
                <h3 style={{ marginTop: 0 }}>WhatsApp</h3>
                <p>
                  <a
                    href={waLink("Hi AZESA! I have a question about your chocolates.")}
                    target="_blank"
                    rel="noopener"
                    style={{ fontWeight: 800, color: "#128c4a" }}
                  >
                    {SITE.whatsappDisplay} ↗
                  </a>{" "}
                  — order, gifting ya koi bhi sawaal, seedha chat karo.
                </p>
              </div>
              <div className="how">
                <h3 style={{ marginTop: 0 }}>Home</h3>
                <p>
                  AZESA Chocolates · {SITE.address}
                  <br />
                  Open {SITE.hours} · Since {SITE.founded}
                  <br />
                  FSSAI Licence No. {SITE.fssai}
                  <br />
                  {SITE.domain}
                </p>
              </div>
            </div>
          </div>
          <div>
            <p className="eyebrow">Send a message</p>
            <h2 style={{ marginBottom: "1.6rem" }}>
              Likho, <em>bhejo</em>
            </h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
