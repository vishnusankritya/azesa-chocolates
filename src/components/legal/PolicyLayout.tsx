import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL, POLICY_LINKS } from "@/lib/legal";
import { SITE } from "@/lib/site";

/**
 * Legal page shell in the new storefront design (site.css).
 * The site header/footer come from the (site) layout — no chrome here.
 */
export default function PolicyLayout({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Legal
          </p>
          <h1>{title}</h1>
          <p>
            Last updated: {LEGAL.effective} · {intro}
          </p>
        </div>
      </div>

      <section>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div
            className="legal-prose"
            style={{ lineHeight: 1.75, color: "var(--muted)" }}
          >
            {children}
          </div>

          {/* Contact block — required for payment providers / e-commerce rules */}
          <div className="summary-box" style={{ marginTop: "2.4rem" }}>
            <h3 style={{ fontSize: "1.4rem", marginBottom: ".6rem" }}>Contact us</h3>
            <p style={{ margin: 0 }}>
              <b>Business:</b> {LEGAL.entityLabel}
              <br />
              <b>Address:</b> {LEGAL.address}
              <br />
              <b>Phone / WhatsApp:</b>{" "}
              <a href={LEGAL.phoneHref} style={{ fontWeight: 800, color: "var(--red)" }}>
                {LEGAL.phone}
              </a>
              {LEGAL.email && (
                <>
                  <br />
                  <b>Email:</b> {LEGAL.email}
                </>
              )}
              <br />
              <b>FSSAI Licence No.:</b> {SITE.fssai}
              <br />
              <b>Hours:</b> {SITE.hours}
            </p>
            <p style={{ margin: ".6rem 0 0", fontSize: ".85rem" }}>
              We respond to every query within 48 hours on business days.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", marginTop: "1.6rem" }}>
            {POLICY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="chip">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
