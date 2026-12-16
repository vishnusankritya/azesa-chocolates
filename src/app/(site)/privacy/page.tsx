import type { Metadata } from "next";
import PolicyLayout from "@/components/legal/PolicyLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — Azesa Chocolates",
  description:
    "What personal data Azesa Chocolates collects, why we collect it, and how you can control it.",
};

export default function PrivacyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      intro="This policy explains what information we collect when you shop with us, how we use it, and the choices you have. We keep it minimal — we only collect what we need to deliver your order."
    >
      <div>
        <h2>1. Information we collect</h2>
        <ul>
          <li>
            <strong>Contact details</strong> — your name, phone number and (optionally) email address,
            given at checkout.
          </li>
          <li>
            <strong>Delivery details</strong> — the shipping address, landmark, city, state and PIN
            code you provide.
          </li>
          <li>
            <strong>Order details</strong> — the products, quantities, amounts and payment method for
            each order.
          </li>
          <li>
            <strong>Technical basics</strong> — standard server logs (such as IP address and browser
            type) generated when you load the site, used for security and abuse prevention.
          </li>
        </ul>
        <p>
          <strong>We do not collect or store any payment credentials.</strong> UPI PINs, card numbers,
          CVVs and bank passwords never reach our servers — they are handled entirely by your UPI app
          or by our payment provider, PhonePe.
        </p>
      </div>

      <div>
        <h2>2. What we do NOT do</h2>
        <ul>
          <li>We do not sell your personal data to anyone.</li>
          <li>We do not share your data with advertisers or data brokers.</li>
          <li>We do not store your card or UPI credentials.</li>
        </ul>
      </div>

      <div>
        <h2>3. How we use your information</h2>
        <ul>
          <li>To pack, ship and deliver your order, and to contact you about it.</li>
          <li>To confirm payments and issue refunds where needed.</li>
          <li>To answer your questions and resolve complaints.</li>
          <li>To keep records required by tax, accounting and food-safety law.</li>
          <li>To prevent fraud and keep the site secure.</li>
        </ul>
      </div>

      <div>
        <h2>4. Who we share it with</h2>
        <ul>
          <li>
            <strong>Courier and logistics partners</strong> — only the name, address and phone number
            needed to deliver your parcel.
          </li>
          <li>
            <strong>Payment providers</strong> — PhonePe processes online payments; your bank or UPI
            app processes scan-and-pay transfers. They receive the order reference and amount.
          </li>
          <li>
            <strong>Authorities</strong> — where we are legally required to disclose information.
          </li>
        </ul>
      </div>

      <div>
        <h2>5. Cookies and local storage</h2>
        <p>
          We keep your cart in your browser&apos;s local storage so it survives a page refresh. We do
          not use advertising or cross-site tracking cookies. You can clear this data at any time
          from your browser settings; doing so empties your cart.
        </p>
      </div>

      <div>
        <h2>6. How long we keep it</h2>
        <p>
          Order and payment records are retained for as long as required by Indian tax and accounting
          rules (currently up to 8 years). Contact details that are not tied to an order are deleted
          once your query is resolved.
        </p>
      </div>

      <div>
        <h2>7. Your rights</h2>
        <p>You can ask us to:</p>
        <ul>
          <li>Confirm what personal data of yours we hold.</li>
          <li>Correct information that is wrong or out of date.</li>
          <li>Delete data we no longer need for a legal or contractual reason.</li>
          <li>Withdraw consent for non-essential communication at any time.</li>
        </ul>
        <p>
          To make a request, contact us using the details at the bottom of this page. We respond
          within 48 hours on business days.
        </p>
      </div>

      <div>
        <h2>8. Data security</h2>
        <p>
          Data is transmitted over encrypted connections (HTTPS) and stored on access-controlled
          systems. No online service can promise absolute security, but we keep access limited to the
          people who need it to serve you.
        </p>
      </div>

      <div>
        <h2>9. Children</h2>
        <p>
          Our site is not directed at children. Orders should be placed by someone aged 18 or over. We
          do not knowingly collect data from children.
        </p>
      </div>

      <div>
        <h2>10. Grievance officer</h2>
        <p>
          For any privacy concern or complaint, contact our grievance officer using the contact
          details below. We aim to acknowledge within 48 hours and resolve within 15 days, as required
          under Indian consumer protection rules.
        </p>
      </div>

      <div>
        <h2>11. Changes to this policy</h2>
        <p>
          If we change how we handle data, we update this page and revise the date at the top.
        </p>
      </div>
    </PolicyLayout>
  );
}