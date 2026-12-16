// UPIPay / PSP webhook — marks an order paid when the PSP confirms the capture.
// Signature is verified with the UPIPay SDK; unsigned or invalid calls are rejected.
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { isPspConfigured, verifyWebhookSignature } from "@/lib/upipay";
import { serial } from "@/db/mutex";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;
const PAID_STATES = new Set(["success", "captured", "paid", "completed"]);

export async function POST(req: Request) {
  if (!isPspConfigured()) {
    return NextResponse.json({ error: "Payment provider not configured" }, { status: 503 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }
  const signature =
    req.headers.get("x-verify") ??
    req.headers.get("x-phonepe-signature") ??
    req.headers.get("checksumhash") ??
    "";

  const event = verifyWebhookSignature(raw, signature);
  if (!event || !event.verified) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const status = String(event.status ?? "").toLowerCase();
  if (!PAID_STATES.has(status)) {
    return NextResponse.json({ ok: true, ignored: status });
  }

  const orderId = event.orderId;
  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  let outcome = "error";

  try {
    await serial(() =>
      db.transaction(async (tx) => {
        const [order] = await tx
          .select()
          .from(ordersTable)
          .where(eq(ordersTable.id, orderId))
          .limit(1);

        if (!order) {
          outcome = "not_found";
          return;
        }
        if (order.status !== "pending") {
          outcome = "already_" + order.status;
          return;
        }

        // event.amount is in paise per the SDK contract; cross-check it.
        const reported = typeof event.amount === "number" ? event.amount : null;
        if (reported !== null && reported > 0 && reported !== order.amount * 100) {
          outcome = "amount_mismatch";
          return;
        }

        await tx
          .update(ordersTable)
          .set({ status: "paid", paymentId: event.transactionId ?? null })
          .where(eq(ordersTable.id, orderId));

        await tx
          .update(paymentsTable)
          .set({ status: "captured", raw: event as unknown as object })
          .where(eq(paymentsTable.orderId, orderId));

        outcome = "paid";
      })
    );
  } catch {
    return NextResponse.json({ error: "Could not record payment" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, recorded: outcome === "paid", outcome });
}
