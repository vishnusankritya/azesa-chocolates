import type { Metadata } from "next";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Shipping & Delivery — Azesa Chocolates",
  description:
    "Free shipping across India. Dispatch times, delivery estimates and how we pack heat-sensitive chocolates.",
};

export default function ShippingPage() {
  return (
    <PolicyLayout
      title="Shipping & Delivery"
      intro="We ship handcrafted chocolates and cookies across India, free of charge on every order. Here is exactly what to expect after you pay."
    >
      <div>
        <h2>1. Shipping charges</h2>
        <p>
          <strong>Free shipping on all orders, anywhere in India.</strong> The price you see at checkout
          is the price you pay — there are no handling, packaging or delivery fees added.
        </p>
      </div>

      <div>
        <h2>2. Dispatch time</h2>
        <p>
          Orders are packed and handed to the courier within <strong>{LEGAL.dispatchDays}</strong> of
          payment confirmation. Orders that need a custom hamper or a crochet rakhi may take up to 2
          additional days, and we will tell you if that applies.
        </p>
        <p>
          Scan-and-pay UPI orders are dispatched once we verify the payment against our account —
          usually within a few hours during business hours.
        </p>
      </div>

      <div>
        <h2>3. Delivery estimates</h2>
        <ul>
          <li>
            <strong>Metro cities:</strong> {LEGAL.shipDaysShort} after dispatch.
          </li>
          <li>
            <strong>Other cities and towns:</strong> {LEGAL.shipDaysRemote} after dispatch.
          </li>
          <li>
            <strong>Remote and North-East PIN codes:</strong> may take a little longer; we will inform
            you if your address falls in this category.
          </li>
        </ul>
        <p>
          These are estimates from our courier partners, not guarantees. Weather, festivals and courier
          disruptions can add days.
        </p>
      </div>

      <div>
        <h2>4. How we pack</h2>
        <p>
          Chocolate hates heat, so we pack accordingly:
        </p>
        <ul>
          <li>Multi-layer outer carton with padding to absorb shocks in transit.</li>
          <li>Insulated packing during summer months and for destinations with hot climates.</li>
          <li>Sealed, tamper-evident inner packs with the best-before date printed on them.</li>
        </ul>
        <p>
          Chocolate may arrive slightly soft in very hot weather. Placing it in a cool, dry place (not
          the refrigerator, which causes sugar bloom) restores texture. Softening from heat does not
          affect edibility.
        </p>
      </div>

      <div>
        <h2>5. Tracking</h2>
        <p>
          Once your parcel is booked, we send the courier name and tracking number to the phone number
          you provided at checkout. You can also ask us for the status at any time on {LEGAL.phone}.
        </p>
      </div>

      <div>
        <h2>6. Serviceable addresses</h2>
        <p>
          We deliver to residential and office addresses across India. Please provide a complete
          address with a landmark and a reachable phone number. If your PIN code is not serviceable by
          our couriers, we will inform you and offer a full refund.
        </p>
      </div>

      <div>
        <h2>7. Failed delivery and returned parcels</h2>
        <ul>
          <li>
            Couriers make up to three delivery attempts and call the number provided. Please keep it
            reachable.
          </li>
          <li>
            If a parcel is returned undelivered because the address or phone number was wrong, or
            because delivery was repeatedly refused, we refund the product value after deducting the
            actual return shipping cost. Chocolates returned to us after transit are not resalable.
          </li>
          <li>
            If the fault is ours or the courier&apos;s, you receive a full refund or a free
            replacement — your choice.
          </li>
        </ul>
      </div>

      <div>
        <h2>8. Damaged in transit</h2>
        <p>
          If the outer box arrives visibly damaged, you may refuse delivery and ask the courier to
          return it, then contact us so we can reship. If you accept it and find the contents damaged,
          report it within {LEGAL.returnWindowHours} hours with photographs — see our Refund &amp;
          Cancellation policy.
        </p>
      </div>
    </PolicyLayout>
  );
}