import { NextResponse } from "next/server";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  products as productsTable,
  customers as customersTable,
  addresses as addressesTable,
  orders as ordersTable,
  orderItems as orderItemsTable,
  payments as paymentsTable,
} from "@/db/schema";
import { createRazorpayOrder, isRazorpayConfigured } from "@/lib/razorpay";
import { isSameOrigin, clientIp } from "@/lib/security";
import { rateLimitShared } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validators";
import { serial } from "@/db/mutex";
import { buildUpiPayment } from "@/lib/upipay";
import { createPhonePePayment, isPhonePeConfigured } from "@/lib/phonepe";
import { UPI_ID } from "@/lib/upi";
import { SITE, deliveryFor } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 256 * 1024; // 256kb — reject oversized JSON early

function err(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

/** Look up an order previously created with this idempotency key (+ its payer phone). */
async function findOrderByClientRef(ref: string) {
  const [order] = await serial(() =>
    db.select().from(ordersTable).where(eq(ordersTable.clientRef, ref)).limit(1)
  );
  if (!order) return null;
  const [pay] = await serial(() =>
    db.select().from(paymentsTable).where(eq(paymentsTable.orderId, order.id)).limit(1)
  );
  let phone: string | null = order.guestPhone ?? null;
  if (!phone && order.customerId) {
    const [c] = await serial(() =>
      db.select().from(customersTable).where(eq(customersTable.id, order.customerId as string)).limit(1)
    );
    phone = c?.phone ?? null;
  }
  return { order, pay, phone };
}

/** Re-send the response for an order that already exists for this idempotency key. */
async function replayOrder(
  existing: NonNullable<Awaited<ReturnType<typeof findOrderByClientRef>>>,
  phone: string
) {
  const { order, pay } = existing;
  // A guessed/re-used key must never reveal somebody else's order.
  if (existing.phone && existing.phone !== phone) {
    return err(409, "This checkout reference was already used — please retry.");
  }
  const base = {
    orderId: order.id,
    amount: order.amount,
    paymentMethod: order.paymentMethod,
    status: order.status,
    replayed: true,
  };
  if (order.status !== "pending") return NextResponse.json(base, { status: 200 });

  if (order.paymentMethod === "upi_qr") {
    const upiPayment = await buildUpiPayment({
      amount: order.amount,
      orderId: order.id,
      note: `Order ${order.id.slice(0, 8).toUpperCase()}`,
    });
    return NextResponse.json(
      {
        ...base,
        ...(upiPayment
          ? {
              upiLink: upiPayment.uri,
              upiUri: upiPayment.uri,
              upiProvider: upiPayment.provider,
              upiIntentLinks: upiPayment.intentLinks,
              upiQrSvg: upiPayment.qrSvg ?? null,
            }
          : {}),
      },
      { status: 200 }
    );
  }
  if (order.paymentMethod === "phonepe") {
    const raw = (pay?.raw ?? null) as { redirectUrl?: string; orderId?: string } | null;
    return NextResponse.json(
      { ...base, ...(raw?.redirectUrl ? { redirectUrl: raw.redirectUrl } : {}), phonepeOrderId: raw?.orderId ?? null },
      { status: 200 }
    );
  }
  return NextResponse.json({ ...base, razorpayOrderId: pay?.razorpayOrderId ?? null }, { status: 200 });
}

export async function POST(req: Request) {
  // CSRF: reject cross-origin mutating requests.
  if (!isSameOrigin(req)) {
    return err(403, "Cross-origin request rejected");
  }

  // Rate limit the write path per IP.
  if (!(await rateLimitShared(`checkout:${clientIp(req)}`, 10, 60_000))) {
    return err(429, "Too many attempts. Please try again shortly.");
  }

  // Body size cap to prevent oversized-JSON DoS.
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return err(413, "Request body too large");
  }

  let bodyJson: unknown;
  try {
    bodyJson = raw ? JSON.parse(raw) : null;
  } catch {
    return err(400, "Invalid request body");
  }

  const parsed = checkoutSchema.safeParse(bodyJson);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message || "Invalid checkout data";
    return err(400, msg);
  }
  const { items, customer, address, payment, promo, idempotencyKey } = parsed.data;
  // Idempotency: a retried submit with the same key gets the same order back
  // instead of creating a duplicate.
  if (idempotencyKey) {
    const existing = await findOrderByClientRef(idempotencyKey);
    if (existing) return replayOrder(existing, customer.phone.trim());
  }

  // Load products from the DB (authoritative prices — never trust the client's totals).
  // Catalog identifiers exposed to the client are slugs ("mango", "rakhi-chaos-hamper").
  const productIds = items.map((i) => i.productId);
  const rows = await serial(() =>
    db.select().from(productsTable).where(inArray(productsTable.slug, productIds))
  );

  const productBySlug = new Map<string, (typeof rows)[number]>();
  for (const row of rows) productBySlug.set(row.slug, row);

  let amount = 0;
  const lineItems: { productId: string; productName: string; unitPrice: number; qty: number }[] = [];
  /** Units of stock each line consumes (a pack of 5 consumes 5 units). */
  const stockUnits: { productId: string; units: number }[] = [];
  for (const it of items) {
    const p = productBySlug.get(it.productId);
    if (!p || p.availability !== "available") {
      return err(400, `A product in your cart is not currently available`);
    }
    const qty = Math.max(1, Math.min(99, Math.floor(it.qty)));

    // Pack pricing is resolved server-side from the product's own pack list —
    // never from the client's numbers.
    let unitPrice = p.price;
    let unitsPer = 1;
    let label = p.name;
    if (it.pack) {
      const pack = (p.packs ?? []).find((x) => x.label === it.pack);
      if (!pack) return err(400, `${p.name} — that pack option is no longer available`);
      unitPrice = pack.price;
      unitsPer = Math.max(1, pack.qty);
      label = `${p.name} (${pack.label})`;
    }

    const units = qty * unitsPer;
    if (p.stock < units) return err(400, `Only ${Math.floor(p.stock / unitsPer)} left of ${label}`);

    amount += unitPrice * qty;
    lineItems.push({ productId: p.id, productName: label, unitPrice, qty });
    stockUnits.push({ productId: p.id, units });
  }
  if (amount <= 0) return err(400, "Invalid order total");

  // Promo code (AZESA10) + delivery rule (₹500+ FREE, else ₹79) — mirrors the
  // storefront UI so the charged amount always matches what the cart showed.
  const promoOk = Boolean(promo) && promo!.trim().toUpperCase() === SITE.promoCode;
  const discount = promoOk ? Math.round((amount * SITE.promoPct) / 100) : 0;
  const payable = Math.max(0, amount - discount);
  amount = payable + deliveryFor(payable);

  if (payment === "online" && !isRazorpayConfigured()) {
    return err(503, "Online payment isn't enabled yet — please use UPI Scan & Pay.");
  }

  // UPI needs a payee VPA to build the QR / deep links for.
  if (payment === "upi_qr" && !UPI_ID) {
    return err(503, "UPI payments aren't configured yet (missing NEXT_PUBLIC_UPI_ID).");
  }

  // PhonePe hosted checkout needs v2 OAuth credentials.
  if (payment === "phonepe" && !isPhonePeConfigured()) {
    return err(503, "PhonePe isn't configured yet (missing PHONEPE_CLIENT_ID / PHONEPE_CLIENT_SECRET).");
  }

  let result: { orderId: string; razorpayOrderId: string | null } | undefined;

  await serial(() =>
    db.transaction(async (tx) => {
    // Find or create the customer by phone.
    let [cust] = await tx
      .select()
      .from(customersTable)
      .where(eq(customersTable.phone, customer!.phone!.trim()))
      .limit(1);
    if (!cust) {
      [cust] = await tx
        .insert(customersTable)
        .values({
          name: customer!.name!.trim(),
          phone: customer!.phone!.trim(),
          email: customer!.email?.trim() || null,
        })
        .returning();
    }

    const [addr] = await tx
      .insert(addressesTable)
      .values({
        customerId: cust.id,
        line1: address!.address!.trim(),
        landmark: address!.landmark?.trim() || null,
        city: address!.city!.trim(),
        state: address!.state!.trim(),
        pincode: address!.pincode!.trim(),
      })
      .returning();

    const [order] = await tx
      .insert(ordersTable)
      .values({
        customerId: cust.id,
        status: "pending",
        paymentMethod: payment,
        amount,
        shippingAddressId: addr.id,
        clientRef: idempotencyKey ?? null,
      })
      .returning();

    await tx.insert(orderItemsTable).values(
      lineItems.map((li) => ({ orderId: order.id, ...li }))
    );

    // Decrement stock for each ordered item (packs consume qty × pack size).
    // Guarded + atomic: the WHERE re-checks stock >= units, so two concurrent
    // checkouts can never drive stock negative (the earlier check is only a
    // fast-fail; this is the authoritative one).
    for (const su of stockUnits) {
      const [updated] = await tx
        .update(productsTable)
        .set({ stock: sql`${productsTable.stock} - ${su.units}` })
        .where(and(eq(productsTable.id, su.productId), gte(productsTable.stock, su.units)))
        .returning({ id: productsTable.id });
      if (!updated) throw new Error("STOCK_RACE");
    }

    if (payment === "online" && isRazorpayConfigured()) {
      // Build a product snapshot for the Razorpay receipt (truncated).
      const rp = await createRazorpayOrder({ amount, receipt: order.id });
      await tx.insert(paymentsTable).values({
        orderId: order.id,
        razorpayOrderId: rp.id,
        status: "created",
        amount,
        raw: rp,
      });
      result = { orderId: order.id, razorpayOrderId: rp.id };
    } else {
      await tx.insert(paymentsTable).values({
        orderId: order.id,
        status: payment === "upi_qr" ? "upi_pending" : "created",
        amount,
      });
      result = { orderId: order.id, razorpayOrderId: null };
    }
    })
  ).catch(async (e: unknown) => {
    if (e instanceof Error && e.message === "STOCK_RACE") {
      return err(409, "One of your items just sold out — please refresh your cart and try again.");
    }
    // Two identical submits raced: the loser hits the unique index on client_ref.
    if ((e as { code?: string } | null)?.code === "23505" && idempotencyKey) {
      const existing = await findOrderByClientRef(idempotencyKey);
      if (existing) return replayOrder(existing, customer.phone.trim());
    }
    throw e;
  });
  if (result instanceof NextResponse) return result;

  // ── PhonePe hosted checkout ────────────────────────────────────────────
  // The order rows are committed first (idempotent merchantOrderId = our order id),
  // then we ask PhonePe for a hosted-checkout URL and send the customer there.
  if (payment === "phonepe") {
    const base = process.env.APP_BASE_URL || new URL(req.url).origin;
    const pp = await createPhonePePayment({
      merchantOrderId: result!.orderId,
      amountPaise: amount * 100,
      redirectUrl: `${base}/cart?order=${result!.orderId}`,
    });

    if (!pp || !pp.redirectUrl) {
      return err(502, "Couldn't reach PhonePe just now. Please try again.");
    }

    await serial(() =>
      db
        .update(paymentsTable)
        .set({ status: "created", raw: pp as unknown as object })
        .where(eq(paymentsTable.orderId, result!.orderId))
    );
    await serial(() =>
      db
        .update(ordersTable)
        .set({ paymentId: pp.phonepeOrderId })
        .where(eq(ordersTable.id, result!.orderId))
    );

    return NextResponse.json(
      {
        orderId: result!.orderId,
        amount,
        paymentMethod: payment,
        status: "pending",
        redirectUrl: pp.redirectUrl,
        phonepeOrderId: pp.phonepeOrderId,
      },
      { status: 201 }
    );
  }

  // Build the UPIPay payment payload (fixed-amount URI + per-app deep links + SVG QR).
  const note = `Order ${result!.orderId.slice(0, 8).toUpperCase()} · ${customer!.name
    .trim()
    .split(/\s+/)[0]} · ${lineItems.map((li) => `${li.qty}x ${li.productName}`).join(", ")}`;

  const upiPayment =
    payment === "upi_qr"
      ? await buildUpiPayment({ amount, orderId: result!.orderId, note })
      : null;

  return NextResponse.json(
    {
      orderId: result!.orderId,
      amount,
      paymentMethod: payment,
      razorpayOrderId: result!.razorpayOrderId,
      status: "pending",
      ...(upiPayment
        ? {
            upiLink: upiPayment.uri, // back-compat: existing QR renderer
            upiUri: upiPayment.uri,
            upiProvider: upiPayment.provider,
            upiIntentLinks: upiPayment.intentLinks,
            upiQrSvg: upiPayment.qrSvg ?? null,
          }
        : {}),
    },
    { status: 201 }
  );
}
