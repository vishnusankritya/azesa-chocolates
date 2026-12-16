// Poll the PSP for an order's authoritative payment status.
// Used by the checkout UI to confirm a UPI payment without waiting for a webhook.
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { fetchPaymentStatus, isPspConfigured } from "@/lib/upipay";
import { clientIp } from "@/lib/security";
import { rateLimitShared } from "@/lib/rate-limit";
import { serial } from "@/db/mutex";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAID_STATES = new Set(["success", "captured", "paid", "completed"]);

export async function GET(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  if (!UUID_RE.test(orderId)) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }
  if (!(await rateLimitShared(`paystatus:${clientIp(req)}`, 30, 60_000))) {
    return NextResponse.json({ error: "Too many status checks — please wait a moment." }, { status: 429 });
  }

  if (!isPspConfigured()) {
    return NextResponse.json({ error: "Payment provider not configured" }, { status: 503 });
  }

  const [order] = await serial(() =>
    db
      .select({
        amount: ordersTable.amount,
        paymentMethod: ordersTable.paymentMethod,
      })
      .from(ordersTable)
      .where(eq(ordersTable.id, orderId))
      .limit(1)
  );
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const result = await fetchPaymentStatus(orderId);
  if (!result) {
    return NextResponse.json({ error: "Status unavailable" }, { status: 502 });
  }

  const status = String(result.status ?? "").toLowerCase();
  // Accept amounts reported in either rupees or paise, and never mark paid when
  // the reported amount clearly differs from the order total.
  const reported = typeof result.amount === "number" ? result.amount : null;
  const amountMatches =
    reported === null ||
    reported === order.amount ||
    reported === order.amount * 100;
  const providerMatches = order.paymentMethod === "upi_qr";
  const paid = PAID_STATES.has(status) && amountMatches && providerMatches;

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
            .set({ status: "paid", paymentId: result.transactionId ?? null })
            .where(eq(ordersTable.id, orderId));

          await tx
            .update(paymentsTable)
            .set({ status: "captured", raw: result as unknown as object })
            .where(eq(paymentsTable.orderId, orderId));
        })
      );
    } catch {
      // Status is still reported back; the webhook will retry the DB write.
    }
  }

  return NextResponse.json({
    orderId,
    status,
    paid,
    amount: result.amount,
  });
}
