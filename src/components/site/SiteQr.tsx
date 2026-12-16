"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

type IntentLinks = {
  generic?: string;
  phonepe?: string;
  gpay?: string;
  paytm?: string;
  bhim?: string;
};

const APPS: { key: keyof IntentLinks; label: string }[] = [
  { key: "phonepe", label: "PhonePe" },
  { key: "gpay", label: "Google Pay" },
  { key: "paytm", label: "Paytm" },
  { key: "bhim", label: "BHIM" },
];

/** New-design UPI QR block (same contract as the old UPIQr, styled with site.css). */
export default function SiteQr({
  amount,
  orderRef,
  upiLink,
  intentLinks,
  provider,
}: {
  amount: number;
  orderRef: string;
  upiLink: string;
  intentLinks?: IntentLinks | null;
  provider?: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(upiLink, {
      width: 240,
      margin: 1,
      color: { dark: "#211106", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => setQr(null));
  }, [upiLink]);

  const vpa = (() => {
    try {
      return (
        new URL(upiLink.replace("upi://pay?", "https://x/?")).searchParams.get("pa") ?? ""
      );
    } catch {
      return "";
    }
  })();

  const copyVpa = async () => {
    try {
      await navigator.clipboard.writeText(vpa);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="delivery-info" style={{ textAlign: "center", marginTop: "1rem" }}>
      <p style={{ margin: 0 }}>Scan to pay {amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}</p>
      <p style={{ margin: ".15rem 0 0", fontWeight: 600, color: "var(--muted)", fontSize: ".82rem" }}>
        via any UPI app · exact amount, non-editable
      </p>
      <div style={{ margin: ".9rem auto .4rem", width: 240 }}>
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt="UPI QR code" width={240} height={240} style={{ borderRadius: 14 }} />
        ) : (
          <div style={{ height: 240, display: "grid", placeItems: "center" }}>Generating QR…</div>
        )}
      </div>
      <p style={{ margin: ".2rem 0", fontWeight: 800 }}>Order {orderRef}</p>
      {vpa && (
        <button
          type="button"
          className="guide-back"
          onClick={copyVpa}
          aria-label={`Copy UPI ID ${vpa}`}
        >
          {vpa} · {copied ? "copied ✓" : "copy"}
        </button>
      )}
      {intentLinks && (
        <div className="pay-row" style={{ marginTop: ".8rem" }}>
          {APPS.filter((a) => intentLinks[a.key]).map((a) => (
            <a key={a.key} className="pay" href={intentLinks[a.key] as string}>
              {a.label}
            </a>
          ))}
        </div>
      )}
      <a
        className="btn btn-dark"
        style={{ width: "100%", marginTop: ".8rem" }}
        href={intentLinks?.generic || upiLink}
      >
        Open UPI app
      </a>
      <p className="form-note" style={{ marginTop: ".6rem" }}>
        {provider && provider !== "static"
          ? "Payment is verified automatically once your bank confirms."
          : "Pay the exact amount above. Your order is confirmed once we verify the receipt."}
      </p>
    </div>
  );
}
