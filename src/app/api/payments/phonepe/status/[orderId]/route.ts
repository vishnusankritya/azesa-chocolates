// Poll PhonePe for an order's authoritative status and sync it locally.
// Used by the cart page after the customer returns from hosted checkout.
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { getPhonePeOrderStatus, isPhonePeConfigured } from "@/lib/phonepe";
import { clientIp } from "@/lib/security";
import { rateLimitShared } from "@/lib/rate-limit";
import { serial } from "@/db/mutex";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  if (!UUID_RE.test(orderId)) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }
  if (!(await rateLimitShared(`paystatus:${clientIp(req)}`, 30, 60_000))) {
    return NextResponse.json({ error: "Too many status checks — please wait a moment." }, { status: 429 });
  }

  if (!isPhonePeConfigured()) {
    return NextResponse.json({ error: "PhonePe not configured" }, { status: 503 });
  }

  const [order] = await serial(() =>
    db
      .select({
        amount: ordersTable.amount,
        status: ordersTable.status,
        paymentMethod: ordersTable.paymentMethod,
      })
      .from(ordersTable)
      .where(eq(ordersTable.id, orderId))
      .limit(1)
  );
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const status = await getPhonePeOrderStatus(orderId);
  if (!status) {
    return NextResponse.json({ error: "Status unavailable" }, { status: 502 });
  }

  // Never mark an order paid unless PhonePe confirms the SAME amount that was
  // charged for this order (PhonePe reports paise) and the order was placed on
  // the PhonePe flow.
  const amountMatches =
    typeof status.amount !== "number" || status.amount <= 0 || status.amount === order.amount * 100;
  const providerMatches = order.paymentMethod === "phonepe";
  const paid = Boolean(status.paid && amountMatches && providerMatches);

  if (paid) {
    try {
      await serial(() =>
        db.transaction(async (tx) => {
          const [order] = await tx
            .select()
            .from(ordersTable)
            .where(eq(ordersTable.id, orderId))
            .limit(1);
          if (!order || order.status === "paid") return;

          await tx
            .update(ordersTable)
            .set({ status: "paid" })
            .where(eq(ordersTable.id, orderId));

          await tx
            .update(paymentsTable)
            .set({ status: "captured", raw: status as unknown as object })
            .where(eq(paymentsTable.orderId, orderId));
        })
      );
    } catch {
      // Report the status regardless; the webhook will reconcile.
    }
  }

  return NextResponse.json({
    orderId,
    state: status.state,
    paid,
    amount: status.amount,
  });
}
