// PhonePe Payment Gateway v2 (OAuth) — zero-middleman UPI/cards/netbanking.
//
// Auth model: client_id + client_secret → OAuth token (`O-Bearer`), NOT the legacy
// merchantId/saltKey X-VERIFY scheme. Sandbox and production use different hosts AND
// different credentials.
//
// Docs: https://developer.phonepe.com/payment-gateway/
import { createHash } from "crypto";

const HOSTS = {
  sandbox: {
    auth: "https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token",
    pay: "https://api-preprod.phonepe.com/apis/pg-sandbox/checkout/v2/pay",
    status: "https://api-preprod.phonepe.com/apis/pg-sandbox/checkout/v2/order",
  },
  production: {
    auth: "https://api.phonepe.com/apis/identity-manager/v1/oauth/token",
    pay: "https://api.phonepe.com/apis/pg/checkout/v2/pay",
    status: "https://api.phonepe.com/apis/pg/checkout/v2/order",
  },
} as const;

export type PhonePeEnv = keyof typeof HOSTS;

export function getPhonePeEnv(): PhonePeEnv {
  return process.env.PHONEPE_ENV === "production" ? "production" : "sandbox";
}

export function isPhonePeConfigured(): boolean {
  return Boolean(
    process.env.PHONEPE_CLIENT_ID && process.env.PHONEPE_CLIENT_SECRET
  );
}

// ── OAuth token cache ────────────────────────────────────────────────────
// PhonePe tokens carry an absolute `expires_at` (epoch seconds). Refresh a few
// minutes early so an in-flight request never races the expiry.
type CachedToken = { token: string; expiresAt: number };
const g = globalThis as typeof globalThis & { __phonepeToken?: CachedToken };

async function getAccessToken(): Promise<string | null> {
  if (!isPhonePeConfigured()) return null;

  const cached = g.__phonepeToken;
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.expiresAt - 300 > now) return cached.token;

  const body = new URLSearchParams({
    client_id: process.env.PHONEPE_CLIENT_ID as string,
    client_secret: process.env.PHONEPE_CLIENT_SECRET as string,
    client_version: process.env.PHONEPE_CLIENT_VERSION || "1",
    grant_type: "client_credentials",
  });

  try {
    const res = await fetch(HOSTS[getPhonePeEnv()].auth, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token?: string; expires_at?: number };
    if (!json.access_token) return null;
    g.__phonepeToken = {
      token: json.access_token,
      expiresAt: Number(json.expires_at) || now + 900,
    };
    return g.__phonepeToken.token;
  } catch {
    return null;
  }
}

export type PhonePePayment = {
  phonepeOrderId: string;
  state: string;
  /** Hosted checkout page the customer should be sent to. */
  redirectUrl: string | null;
};

/** Create a payment and get the hosted-checkout redirect URL. */
export async function createPhonePePayment({
  merchantOrderId,
  amountPaise,
  redirectUrl,
  expireAfterSeconds = 1200,
}: {
  merchantOrderId: string;
  amountPaise: number;
  redirectUrl: string;
  expireAfterSeconds?: number;
}): Promise<PhonePePayment | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const res = await fetch(HOSTS[getPhonePeEnv()].pay, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `O-Bearer ${token}`,
      },
      body: JSON.stringify({
        merchantOrderId,
        amount: Math.round(amountPaise),
        expireAfter: expireAfterSeconds,
        paymentFlow: {
          type: "PG_CHECKOUT",
          merchantUrls: { redirectUrl },
        },
      }),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = (await res.json()) as {
      orderId?: string;
      state?: string;
      redirectUrl?: string;
    };
    return {
      phonepeOrderId: json.orderId ?? "",
      state: json.state ?? "PENDING",
      redirectUrl: json.redirectUrl ?? null,
    };
  } catch {
    return null;
  }
}

export type PhonePeStatus = {
  state: string;
  /** Normalised: true when PhonePe reports the payment as captured. */
  paid: boolean;
  amount: number | null;
};

/** Authoritative order status straight from PhonePe. */
export async function getPhonePeOrderStatus(
  merchantOrderId: string
): Promise<PhonePeStatus | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const res = await fetch(
      `${HOSTS[getPhonePeEnv()].status}/${encodeURIComponent(merchantOrderId)}/status`,
      {
        headers: { Accept: "application/json", Authorization: `O-Bearer ${token}` },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { state?: string; amount?: number };
    const state = String(json.state ?? "UNKNOWN");
    return {
      state,
      paid: state === "COMPLETED",
      amount: typeof json.amount === "number" ? json.amount : null,
    };
  } catch {
    return null;
  }
}

/**
 * PhonePe v2 signs webhooks with `Authorization: SHA256(username:password)`
 * (hex) using the credentials configured in the PhonePe dashboard.
 */
export function verifyPhonePeWebhookAuth(authHeader: string | null): boolean {
  const username = process.env.PHONEPE_WEBHOOK_USERNAME;
  const password = process.env.PHONEPE_WEBHOOK_PASSWORD;
  if (!username || !password || !authHeader) return false;

  const expected = createHash("sha256").update(`${username}:${password}`).digest("hex");
  const got = authHeader.replace(/^SHA256\s+/i, "").trim();

  // Constant-time-ish comparison (same length required).
  if (got.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}
