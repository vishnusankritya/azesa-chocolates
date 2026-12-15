import Link from "next/link";
import type { ReactNode } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { LEGAL, POLICY_LINKS } from "@/lib/legal";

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
      <div className="bg-brand-cream p-2 md:p-3">
        <div className="flex flex-col gap-2 md:gap-3">
          <AnnouncementBar />
          <Nav />
        </div>
      </div>
      <main>
        <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-3xl px-6 md:px-8">
        <p className="font-heading text-sm font-black uppercase tracking-[0.18em] text-[#f47920]">
          Legal
        </p>
        <h1 className="mt-2 font-heading text-4xl font-black tracking-[-0.02em] text-brand-dark md:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm font-semibold text-brand-dark/50">Last updated: {LEGAL.effective}</p>
        <p className="mt-6 text-brand-dark/70">{intro}</p>

        <div className="mt-10 space-y-8 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-brand-dark [&_h3]:font-heading [&_h3]:text-base [&_h3]:font-black [&_h3]:text-brand-dark [&_p]:mt-2 [&_p]:text-brand-dark/70 [&_li]:text-brand-dark/70 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          {children}
        </div>

        {/* Contact block — required by payment providers and e-commerce rules */}
        <div className="mt-14 rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] p-6 shadow-[4px_4px_0_0_#1c1109]">
          <h2 className="font-heading text-lg font-black text-brand-dark">Contact us</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-brand-dark/70">
            <li>
              <span className="font-semibold text-brand-dark">Business:</span> {LEGAL.entityLabel}
            </li>
            <li>
              <span className="font-semibold text-brand-dark">Address:</span> {LEGAL.address}
            </li>
            <li>
              <span className="font-semibold text-brand-dark">Phone / WhatsApp:</span>{" "}
              <a href={LEGAL.phoneHref} className="underline decoration-brand-dark/30 hover:text-brand-orange">
                {LEGAL.phone}
              </a>
            </li>
            {LEGAL.email && (
              <li>
                <span className="font-semibold text-brand-dark">Email:</span>{" "}
                <a href={`mailto:${LEGAL.email}`} className="underline decoration-brand-dark/30 hover:text-brand-orange">
                  {LEGAL.email}
                </a>
              </li>
            )}
            {LEGAL.fssai && (
              <li>
                <span className="font-semibold text-brand-dark">FSSAI Licence No.:</span> {LEGAL.fssai}
              </li>
            )}
          </ul>
          <p className="mt-4 text-xs font-semibold text-brand-dark/45">
            We respond to every query within 48 hours on business days.
          </p>
        </div>

        {/* Cross-links */}
        <div className="mt-8 flex flex-wrap gap-2">
          {POLICY_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full border-2 border-brand-dark/25 px-3.5 py-1.5 font-heading text-[11px] font-black uppercase tracking-wide text-brand-dark transition-colors hover:border-brand-dark hover:bg-brand-dark hover:text-brand-cream"
            >
              {l.label}
            </Link>
          ))}
        </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}