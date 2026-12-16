import type { Metadata } from "next";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Service — Azesa Chocolates",
  description:
    "The terms that apply when you buy handcrafted chocolates and cookies from Azesa Chocolates.",
};

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms of Service"
      intro={`These terms govern your use of the Azesa Chocolates website and any order you place with us. By placing an order you accept these terms.`}
    >
      <div>
        <h2>1. Who we are</h2>
        <p>
          {LEGAL.entityLabel} (&quot;Azesa&quot;, &quot;we&quot;, &quot;us&quot;) is a small-batch
          chocolate and cookie maker based in {LEGAL.address}. You can reach us at {LEGAL.phone}.
        </p>
      </div>

      <div>
        <h2>2. Products</h2>
        <p>
          All our chocolates and cookies are handcrafted in small batches. Because of this, slight
          variations in shape, colour, finish and packaging are normal and are not defects. Product
          photographs are indicative; the packaging you receive may differ in minor design detail.
        </p>
      </div>

      <div>
        <h2>3. Prices and taxes</h2>
        <p>
          All prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless
          stated otherwise. We may change prices or run promotions at any time; the price shown at
          the moment you place your order is the price that applies to that order.
        </p>
      </div>

      <div>
        <h2>4. Orders and acceptance</h2>
        <p>
          Placing an order is an offer to buy. Your order is accepted once we confirm it. We may
          decline or cancel an order if a product is out of stock, if the delivery address is not
          serviceable, if the price was listed in error, or if we suspect misuse. If we cancel after
          you have paid, you receive a full refund.
        </p>
      </div>

      <div>
        <h2>5. Payments</h2>
        <p>
          We accept UPI payments made to our verified UPI ID <strong>{LEGAL.upiId}</strong>, and
          online payments through our payment partner PhonePe. We do not offer cash on delivery.
        </p>
        <ul>
          <li>
            We never see or store your UPI PIN, card number, CVV or banking credentials. These are
            handled entirely inside your UPI app or the payment provider.
          </li>
          <li>
            Scan-and-pay orders are marked paid after we verify the receipt against our account.
          </li>
          <li>Please pay the exact amount shown, as UPI requests use a fixed, non-editable amount.</li>
        </ul>
      </div>

      <div>
        <h2>6. Shipping</h2>
        <p>
          Shipping and delivery timelines are described in our Shipping &amp; Delivery policy, which
          forms part of these terms.
        </p>
      </div>

      <div>
        <h2>7. Cancellations and refunds</h2>
        <p>
          Cancellation, replacement and refund rules are set out in our Refund &amp; Cancellation
          policy, which forms part of these terms.
        </p>
      </div>

      <div>
        <h2>8. Food safety and allergens</h2>
        <p>
          Our products are food items. Please read this before ordering:
        </p>
        <ul>
          <li>
            Chocolates and cookies typically contain <strong>milk</strong>,{" "}
            <strong>nuts</strong> (including almond, pistachio and cashew), and{" "}
            <strong>wheat/gluten</strong>. Some products contain soy lecithin.
          </li>
          <li>
            All products are made in a kitchen that also handles nuts, milk, wheat and soy. We cannot
            guarantee the absence of trace allergens.
          </li>
          <li>
            If you have a severe allergy, please contact us before ordering so we can advise you.
          </li>
          <li>
            Store products in a cool, dry place away from direct sunlight. Consume within the
            best-before period printed on the pack. Chocolate may soften in transit during hot
            weather; this does not affect edibility.
          </li>
        </ul>
      </div>

      <div>
        <h2>9. Intellectual property</h2>
        <p>
          The Azesa name, logo, product artwork, photographs and site content belong to us and may
          not be copied, reproduced or used commercially without our written permission.
        </p>
      </div>

      <div>
        <h2>10. Acceptable use</h2>
        <p>
          You agree not to misuse the site — including attempting to disrupt it, scraping it at
          scale, placing fraudulent orders, or using false contact or delivery details.
        </p>
      </div>

      <div>
        <h2>11. Limitation of liability</h2>
        <p>
          To the extent permitted by law, our liability for any claim relating to an order is limited
          to the amount you paid for that order. We are not liable for indirect losses. Nothing in
          these terms limits rights you have under the Consumer Protection Act, 2019 or other
          applicable Indian law.
        </p>
      </div>

      <div>
        <h2>12. Governing law</h2>
        <p>
          These terms are governed by the laws of India. Disputes are subject to the exclusive
          jurisdiction of the courts at Katihar, Bihar.
        </p>
      </div>

      <div>
        <h2>13. Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The version published on this page at the time
          of your order applies to that order.
        </p>
      </div>
    </PolicyLayout>
  );
}