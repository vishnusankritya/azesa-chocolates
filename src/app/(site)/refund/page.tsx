import type { Metadata } from "next";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Refund & Cancellation — Azesa Chocolates",
  description:
    "How to cancel an order, report a damaged parcel, and how long refunds take at Azesa Chocolates.",
};

export default function RefundPage() {
  return (
    <PolicyLayout
      title="Refund & Cancellation"
      intro="Chocolates are perishable food, so we cannot accept returns of opened or delivered food items. What we do promise is this: if your order arrives damaged, wrong or melted beyond use, we replace it or refund you in full."
    >
      <div>
        <h2>1. Cancelling an order</h2>
        <ul>
          <li>
            <strong>Before dispatch:</strong> you can cancel free of charge. Contact us on{" "}
            {LEGAL.phone} as soon as possible — we dispatch within {LEGAL.dispatchDays}.
          </li>
          <li>
            <strong>After dispatch:</strong> orders cannot be cancelled, because the parcel is already
            in transit and the contents are perishable. You may refuse delivery — see the returns
            section below.
          </li>
          <li>
            <strong>If we cancel:</strong> occasionally a product runs out or an address is not
            serviceable. We will cancel and refund you in full, without any deduction.
          </li>
        </ul>
      </div>

      <div>
        <h2>2. When you are entitled to a replacement or refund</h2>
        <p>Contact us within {LEGAL.returnWindowHours} hours of delivery if:</p>
        <ul>
          <li>The parcel arrived damaged, crushed or tampered with.</li>
          <li>You received the wrong product or a missing item.</li>
          <li>
            The product was melted, leaking or spoiled on arrival, or was past its best-before date.
          </li>
          <li>Any item is not what you ordered.</li>
        </ul>
        <p>
          Please send us photos of the parcel, the packing label and the product. Photos let us raise
          the issue with the courier and settle your claim quickly. Unboxing on camera is helpful but
          not mandatory.
        </p>
      </div>

      <div>
        <h2>3. What is not eligible</h2>
        <ul>
          <li>
            Items that have been opened, partially consumed or stored incorrectly after delivery — this
            is a food-safety rule, not a convenience one.
          </li>
          <li>
            Normal variation in shape, colour or finish, which is expected of handcrafted chocolate.
          </li>
          <li>Softening caused by hot weather where the product is still fit to eat.</li>
          <li>Damage reported after {LEGAL.returnWindowHours} hours of delivery.</li>
          <li>Orders refused at the door without a valid reason (return shipping may be deducted).</li>
        </ul>
      </div>

      <div>
        <h2>4. Refund timelines</h2>
        <ul>
          <li>
            Approved refunds are initiated within 2 business days of us confirming your claim.
          </li>
          <li>
            UPI and PhonePe refunds normally reach the original payment source in{" "}
            <strong>{LEGAL.refundDays}</strong>, depending on your bank.
          </li>
          <li>
            For UPI scan-and-pay orders, we refund to the UPI ID the payment came from. We may ask for
            the transaction reference (UTR) to verify.
          </li>
          <li>We will share the refund reference so you can track it with your bank.</li>
        </ul>
      </div>

      <div>
        <h2>5. Failed or duplicate payments</h2>
        <p>
          If money left your account but the order was not confirmed — or you were charged twice —
          contact us with the transaction reference and a screenshot. Failed UPI payments are usually
          reversed automatically by your bank within 3–7 business days. If a duplicate payment is
          confirmed, we refund the extra amount in full.
        </p>
      </div>

      <div>
        <h2>6. How to raise a claim</h2>
        <ul>
          <li>
            Call or WhatsApp <strong>{LEGAL.phone}</strong> with your order reference.
          </li>
          <li>Include photos of the product and the outer parcel.</li>
          <li>We acknowledge every claim within 48 hours on business days.</li>
        </ul>
      </div>

      <div>
        <h2>7. Your statutory rights</h2>
        <p>
          Nothing in this policy reduces your rights under the Consumer Protection Act, 2019 and the
          Consumer Protection (E-Commerce) Rules, 2020. If you are not satisfied with how we handle a
          claim, you may escalate to the National Consumer Helpline or the appropriate consumer
          commission.
        </p>
      </div>
    </PolicyLayout>
  );
}