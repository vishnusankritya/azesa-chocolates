import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping, Returns & Policies — AZESA Chocolates",
  description:
    "Plain-language AZESA policies — delivery charges, timelines, FSSAI & address, returns & refunds, order confirmation and payment, privacy and terms.",
};

export default function PoliciesPage() {
  return (
    <section>
      <div className="wrap" style={{ maxWidth: 860 }}>
        <p className="eyebrow">Support</p>
        <h1 style={{ fontSize: "clamp(2.4rem,5.4vw,4.1rem)", marginBottom: "1rem" }}>
          Shipping, returns <em>&amp; policies</em>
        </h1>
        <p className="lede" style={{ marginBottom: "2rem" }}>
          Plain-language policies. Final terms confirm with your order — AZESA kabhi chhupa hua
          charge nahi lagata.
        </p>

        <details open>
          <summary>Delivery charges</summary>
          <p>
            {SITE.shippingNote} Cart mein ₹500 tak pahunchte hi delivery FREE ho jati hai — Chhota
            Tohfa Hamper (₹500) par bhi. AZESA has previously shipped via partners such as Cargowale
            and DTDC; the carrier for your order confirms at dispatch.
          </p>
        </details>
        <details>
          <summary>Delivery areas &amp; timelines</summary>
          <p>
            Katihar address par same-day delivery. Katihar ke bahar, poore India mein delivery 7–9
            din mein. Checkout par city aur PIN code daalte hi website tumhara timeline dikha deti
            hai.
          </p>
        </details>
        <details>
          <summary>FSSAI &amp; address</summary>
          <p>
            AZESA Chocolates, {SITE.address}. FSSAI Licence No. {SITE.fssai}. Open {SITE.hours}.
          </p>
        </details>
        <details>
          <summary>Returns &amp; refunds</summary>
          <p>
            Chocolate is perishable, so returns are handled case by case: if your order arrives
            damaged, melted beyond enjoyment, or wrong, contact AZESA within{" "}
            {LEGAL.returnWindowHours} hours with photos and we will make it right — replacement,
            credit or refund as appropriate.
          </p>
        </details>
        <details>
          <summary>Order confirmation &amp; payment</summary>
          <p>
            Checkout par UPI QR (scan &amp; pay) ya PhonePe se payment hota hai. Order placed hone
            par reference milta hai; payment confirm hote hi order dispatch ke liye jaata hai.
          </p>
        </details>
        <details>
          <summary>Privacy</summary>
          <p>
            Details you share at checkout or in forms are used only to process your order or prepare
            your enquiry for AZESA. Read the full{" "}
            <Link href="/privacy" style={{ fontWeight: 800, color: "var(--red)" }}>
              Privacy Policy
            </Link>
            .
          </p>
        </details>
        <details>
          <summary>Terms</summary>
          <p>
            Catalogue prices are as listed (bars ₹180, pinatas from ₹100, cookies from ₹150);
            delivery ₹{SITE.deliveryChargeBelow500}, aur ₹{SITE.freeDeliveryOver}+ orders par FREE.
            AZESA Lab concepts are in development — registering interest is not an order. Product
            weights and unverified ingredients publish only when confirmed. Full{" "}
            <Link href="/terms" style={{ fontWeight: 800, color: "var(--red)" }}>
              Terms of Service
            </Link>
            .
          </p>
        </details>

        <p style={{ marginTop: "2rem", display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
          <Link className="btn btn-dark" href="/contact">
            Still confused? Contact AZESA
          </Link>
          <Link className="btn btn-outline" href="/shipping">
            Shipping policy
          </Link>
          <Link className="btn btn-outline" href="/refund">
            Refund &amp; cancellation
          </Link>
        </p>
      </div>
    </section>
  );
}
