// Poll the PSP for an order's authoritative payment status.
// Used by the checkout UI to confirm a UPI payment without waiting for a webhook.
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { fetchPaymentStatus, isPspConfigured } from "@/lib/upipay";
import { serial } from "@/db/mutex";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAID_STATES = new Set(["success", "captured", "paid", "completed"]);

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  if (!isPspConfigured()) {
    return NextResponse.json({ error: "Payment provider not configured" }, { status: 503 });
  }

  const result = await fetchPaymentStatus(orderId);
  if (!result) {
    return NextResponse.json({ error: "Status unavailable" }, { status: 502 });
  }

  const status = String(result.status ?? "").toLowerCase();
  const paid = PAID_STATES.has(status);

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
