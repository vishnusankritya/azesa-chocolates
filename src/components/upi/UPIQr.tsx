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

export default function UPIQr({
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
      color: { dark: "#1c1109", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => setQr(null));
  }, [upiLink]);

  const copyVpa = async (vpa: string) => {
    try {
      await navigator.clipboard.writeText(vpa);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const vpa = (() => {
    try {
      return new URL(upiLink.replace("upi://pay?", "https://x/?")).searchParams.get("pa") ?? "";
    } catch {
      return "";
    }
  })();

  return (
    <div className="rounded-2xl border-2 border-brand-dark bg-white p-5 text-center">
      <p className="font-heading text-sm font-black uppercase tracking-wide text-brand-dark">
        Scan to pay ₹{amount.toLocaleString("en-IN")}
      </p>
      <p className="mt-0.5 text-xs font-semibold text-brand-dark/50">
        via any UPI app · exact amount, non-editable
      </p>

      <div className="mx-auto mt-4 w-fit">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt="UPI QR code" width={240} height={240} className="rounded-xl" />
        ) : (
          <div className="flex h-[240px] w-[240px] items-center justify-center text-brand-dark/50">
            Generating QR…
          </div>
        )}
      </div>

      <p className="mt-3 font-heading text-sm font-black tracking-wide text-brand-dark">
        Order {orderRef}
      </p>

      {vpa && (
        <button
          type="button"
          onClick={() => copyVpa(vpa)}
          className="mx-auto mt-2 flex cursor-pointer items-center gap-1.5 rounded-full border border-brand-dark/20 px-3 py-1 text-[11px] font-bold text-brand-dark/70 transition-colors hover:border-brand-dark hover:text-brand-dark"
        >
          {vpa}
          <span className="text-brand-dark/40">{copied ? "copied ✓" : "copy"}</span>
        </button>
      )}

      {/* Per-app deep links (mobile: opens the payment app directly) */}
      {intentLinks && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {APPS.filter((a) => intentLinks[a.key]).map((a) => (
            <a
              key={a.key}
              href={intentLinks[a.key] as string}
              className="flex cursor-pointer items-center justify-center rounded-full border-2 border-brand-dark bg-brand-cream px-3 py-2 font-heading text-xs font-black uppercase tracking-wide text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
            >
              {a.label}
            </a>
          ))}
        </div>
      )}

      <a
        href={intentLinks?.generic || upiLink}
        className="mt-3 inline-flex w-full cursor-pointer items-center justify-center rounded-full border-2 border-brand-dark bg-brand-dark px-5 py-2 font-heading text-sm font-black uppercase tracking-wide text-brand-cream shadow-[3px_3px_0_0_#1c1109] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
      >
        Open UPI app
      </a>

      <p className="mt-3 text-xs font-semibold text-brand-dark/55">
        {provider && provider !== "static"
          ? "Payment is verified automatically once your bank confirms."
          : "Pay the exact amount above. Your order is confirmed once we verify the receipt."}
      </p>
    </div>
  );
}
