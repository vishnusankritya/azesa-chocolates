// UPIPay integration — zero-commission UPI payments (PhonePe / Paytm Business),
// with a static "Scan & Pay to our own VPA" fallback so checkout works before any
// PSP credentials are provisioned.
//
// SDK: https://github.com/iamrobinsharaya/upipay
import {
  UPIPay,
  buildUPIUri,
  buildIntentLinks,
  generateUPIQRSvg,
  type UPIIntentLink,
  type PaymentStatusResponse,
  type WebhookEvent,
} from "upipay";
import { UPI_ID, UPI_STORE } from "@/lib/upi";

export type PspProvider = "phonepe" | "paytm";

export type UpiPayment = {
  /** "static" = direct-to-VPA QR (no PSP). Otherwise the PSP that will verify payment. */
  provider: PspProvider | "static";
  /** NPCI-compliant UPI URI (mode=04 → exact, non-editable amount). */
  uri: string;
  /** Per-app deep links for the "open in…" buttons. */
  intentLinks: UPIIntentLink;
  /** Inline SVG QR (served by the SDK, no client-side QR lib needed). */
  qrSvg?: string;
};

/** A PSP is only usable when its credentials are present in the environment. */
export function getPspProvider(): PspProvider | null {
  if (process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_SALT_KEY) return "phonepe";
  if (process.env.PAYTM_MERCHANT_ID && process.env.PAYTM_MERCHANT_KEY) return "paytm";
  return null;
}

export function isPspConfigured(): boolean {
  return getPspProvider() !== null;
}

/** Build the UPIPay client, or null when no PSP credentials are configured. */
export function getUpiPayClient(): UPIPay | null {
  const provider = getPspProvider();
  if (!provider) return null;

  const environment = (process.env.UPIPAY_ENV === "production" ? "production" : "sandbox") as
    | "sandbox"
    | "production";

  const credentials: Record<string, string> =
    provider === "phonepe"
      ? {
          merchantId: process.env.PHONEPE_MERCHANT_ID as string,
          saltKey: process.env.PHONEPE_SALT_KEY as string,
          saltIndex: process.env.PHONEPE_SALT_INDEX || "1",
        }
      : {
          merchantId: process.env.PAYTM_MERCHANT_ID as string,
          merchantKey: process.env.PAYTM_MERCHANT_KEY as string,
          ...(process.env.PAYTM_WEBSITE ? { website: process.env.PAYTM_WEBSITE } : {}),
        };

  try {
    return new UPIPay({ provider, environment, credentials });
  } catch {
    // Bad/incomplete credentials must not break checkout — fall back to static QR.
    return null;
  }
}

/**
 * Build everything the customer needs to pay: the UPI URI, per-app intent links,
 * and an SVG QR. Uses the store's own VPA (static mode) when no PSP is configured.
 */
export async function buildUpiPayment({
  amount,
  orderId,
  note,
}: {
  amount: number;
  orderId: string;
  note: string;
}): Promise<UpiPayment | null> {
  if (!UPI_ID) return null;

  const req = {
    vpa: UPI_ID,
    name: UPI_STORE,
    amount,
    orderId,
    note,
    mode: "fixed" as const, // NPCI mode=04 — amount cannot be edited by the payer
  };

  const uri = buildUPIUri(req);
  const intentLinks = buildIntentLinks(uri);

  let qrSvg: string | undefined;
  try {
    qrSvg = await generateUPIQRSvg(req);
  } catch {
    qrSvg = undefined; // UI falls back to the client-side QR renderer
  }

  return {
    provider: getPspProvider() ?? "static",
    uri,
    intentLinks,
    qrSvg,
  };
}

/** Verify a PSP webhook signature and normalise the event. Null when unconfigured/invalid. */
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string
): WebhookEvent | null {
  const client = getUpiPayClient();
  if (!client) return null;
  try {
    return client.verifyWebhook(payload, signature);
  } catch {
    return null;
  }
}

/** Ask the PSP for the authoritative status of an order. Null when unconfigured. */
export async function fetchPaymentStatus(orderId: string): Promise<PaymentStatusResponse | null> {
  const client = getUpiPayClient();
  if (!client) return null;
  try {
    return await client.checkStatus(orderId);
  } catch {
    return null;
  }
}
