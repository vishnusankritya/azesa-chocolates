// Poll PhonePe for an order's authoritative status and sync it locally.
// Used by the cart page after the customer returns from hosted checkout.
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders as ordersTable, payments as paymentsTable } from "@/db/schema";
import { getPhonePeOrderStatus, isPhonePeConfigured } from "@/lib/phonepe";
import { serial } from "@/db/mutex";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  if (!isPhonePeConfigured()) {
    return NextResponse.json({ error: "PhonePe not configured" }, { status: 503 });
  }

  const status = await getPhonePeOrderStatus(orderId);
  if (!status) {
    return NextResponse.json({ error: "Status unavailable" }, { status: 502 });
  }

  if (status.paid) {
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
    paid: status.paid,
    amount: status.amount,
  });
}
