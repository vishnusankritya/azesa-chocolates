// PhonePe v2 webhook — marks an order paid when PhonePe reports COMPLETED.
// Auth: `Authorization: SHA256...` using the credentials configured in the
// PhonePe dashboard (PHONEPE_WEBHOOK_USERNAME / PHONEPE_WEBHOOK_PASSWORD).
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { isPhonePeConfigured, verifyPhonePeWebhookAuth } from "@/lib/phonepe";
import { serial } from "@/db/mutex";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;

type PhonePeWebhook = {
  event?: string;
  type?: string;
  payload?: {
    merchantOrderId?: string;
    orderId?: string;
    state?: string;
    amount?: number | string;
    transactionId?: string;
    paymentDetails?: unknown;
  };
};

export async function POST(req: Request) {
  if (!isPhonePeConfigured()) {
    return NextResponse.json({ error: "PhonePe not configured" }, { status: 503 });
  }

  if (!verifyPhonePeWebhookAuth(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Invalid webhook authorization" }, { status: 401 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  let body: PhonePeWebhook;
  try {
    body = (raw ? JSON.parse(raw) : {}) as PhonePeWebhook;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const merchantOrderId = body.payload?.merchantOrderId;
  const state = String(body.payload?.state ?? "").toUpperCase();

  if (!merchantOrderId) {
    return NextResponse.json({ error: "Missing merchantOrderId" }, { status: 400 });
  }

  if (state !== "COMPLETED") {
    return NextResponse.json({ ok: true, ignored: state || "unknown" });
  }

  // Outcome is recorded so the caller (and our logs) can tell "paid" apart from
  // "ignored because the amount didn't match the order".
  let outcome = "error";

  try {
    await serial(() =>
      db.transaction(async (tx) => {
        const [order] = await tx
          .select()
          .from(ordersTable)
          .where(eq(ordersTable.id, merchantOrderId))
          .limit(1);

        if (!order) {
          outcome = "not_found";
          return;
        }
        // Only a pending order can flip to paid — never resurrect a cancelled or
        // already-fulfilled order, and replaying a paid one is a no-op.
        if (order.status !== "pending") {
          outcome = "already_" + order.status;
          return;
        }

        // Cross-check the amount the provider says it captured (paise) against
        // the server-side order total before trusting the event.
        const reported = Number(body.payload?.amount);
        if (Number.isFinite(reported) && reported > 0 && reported !== order.amount * 100) {
          outcome = "amount_mismatch";
          return;
        }

        await tx
          .update(ordersTable)
          .set({ status: "paid", paymentId: body.payload?.transactionId ?? order.paymentId ?? null })
          .where(eq(ordersTable.id, merchantOrderId));

        await tx
          .update(paymentsTable)
          .set({ status: "captured", raw: body as unknown as object })
          .where(eq(paymentsTable.orderId, merchantOrderId));

        outcome = "paid";
      })
    );
  } catch {
    return NextResponse.json({ error: "Could not record payment" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, recorded: outcome === "paid", outcome });
}
