import type { Metadata } from "next";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { LEGAL, POLICY_LINKS } from "@/lib/legal";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact — Azesa Chocolates",
  description:
    "Reach Azesa Chocolates for order help, bulk and corporate gifting, or any question. Call or WhatsApp +91 81001 13604.",
};

const CARDS = [
  {
    icon: "📞",
    title: "Call or WhatsApp",
    body: "Fastest way to reach us for order status, delivery or payment help.",
    action: { label: LEGAL.phone, href: LEGAL.phoneHref },
  },
  {
    icon: "📍",
    title: "Our kitchen",
    body: `Handcrafted in ${LEGAL.address}. We are an online-first brand and do not have a walk-in store.`,
  },
  {
    icon: "🎁",
    title: "Bulk & corporate gifting",
    body: "Weddings, festivals, client gifting — custom hampers and branding available. Call us to plan it.",
    action: { label: "Talk to us", href: LEGAL.phoneHref },
  },
  {
    icon: "🕘",
    title: "Support hours",
    body: "Monday to Saturday, 10:00 AM – 7:00 PM IST. Messages received after hours are answered the next working day.",
  },
];

export default function ContactPage() {
  return (
    <PolicyLayout
      title="Contact us"
      intro="Questions about an order, a delivery, a refund, or a gift hamper? We are a small team and we answer every message ourselves."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <div
            key={c.title}
            className="rounded-xl border-2 border-brand-dark/15 bg-[#fbf7ee] p-5"
          >
            <span className="text-2xl" aria-hidden>
              {c.icon}
            </span>
            <h3 className="mt-2">{c.title}</h3>
            <p className="mt-1 text-sm text-brand-dark/70">{c.body}</p>
            {c.action && (
              <a
                href={c.action.href}
                className="mt-2 inline-block font-heading text-xs font-black uppercase tracking-wide text-brand-orange underline decoration-brand-orange/40 hover:decoration-brand-orange"
              >
                {c.action.label}
              </a>
            )}
          </div>
        ))}
      </div>

      <div>
        <h2>Before you write to us</h2>
        <ul>
          <li>Keep your order reference handy — it is shown on the confirmation screen after checkout.</li>
          <li>
            For a damaged or wrong delivery, send photographs of the parcel and product; see our{" "}
            <Link href="/refund" className="underline decoration-brand-dark/30 hover:text-brand-orange">
              Refund &amp; Cancellation
            </Link>{" "}
            policy for the full process.
          </li>
          <li>
            Delivery timelines are covered in{" "}
            <Link href="/shipping" className="underline decoration-brand-dark/30 hover:text-brand-orange">
              Shipping &amp; Delivery
            </Link>
            .
          </li>
          <li>
            Paid but no confirmation? Message us with the UPI transaction reference (UTR) and we will
            trace it.
          </li>
        </ul>
      </div>

      <div>
        <h2>Policies</h2>
        <ul>
          {POLICY_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="underline decoration-brand-dark/30 hover:text-brand-orange">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PolicyLayout>
  );
}