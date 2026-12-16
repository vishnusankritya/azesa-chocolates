// PhonePe v2 webhook — marks an order paid when PhonePe reports COMPLETED.
// Auth: `Authorization: SHA256(username:password)` using the credentials configured
// in the PhonePe dashboard (PHONEPE_WEBHOOK_USERNAME / PHONEPE_WEBHOOK_PASSWORD).
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { isPhonePeConfigured, verifyPhonePeWebhookAuth } from "@/lib/phonepe";
import { serial } from "@/db/mutex";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  if (raw.length > 64 * 1024) {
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

  try {
    await serial(() =>
      db.transaction(async (tx) => {
        const [order] = await tx
          .select()
          .from(ordersTable)
          .where(eq(ordersTable.id, merchantOrderId))
          .limit(1);

        if (!order) throw new Error("order not found");
        if (order.status === "paid") return; // idempotent replay

        await tx
          .update(ordersTable)
          .set({ status: "paid", paymentId: body.payload?.transactionId ?? order.paymentId ?? null })
          .where(eq(ordersTable.id, merchantOrderId));

        await tx
          .update(paymentsTable)
          .set({ status: "captured", raw: body as unknown as object })
          .where(eq(paymentsTable.orderId, merchantOrderId));
      })
    );
  } catch {
    return NextResponse.json({ error: "Could not record payment" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
