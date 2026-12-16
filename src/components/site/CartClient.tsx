"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart, cartKey } from "@/context/CartContext";
import { useSiteUI } from "@/context/SiteUI";
import { useProducts } from "@/lib/useProducts";
import { packPrice } from "@/lib/catalog";
import SiteQr from "@/components/site/SiteQr";
import { INR, SITE } from "@/lib/site";
import { Media } from "@/components/site/PackArt";
import { toSiteProductLoose } from "@/lib/site";

type PaymentMethod = "upi_qr" | "phonepe";

/** One key per cart state: a retried submit replays the same order server-side. */
function newIdempotencyKey(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* insecure context — fall through */
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

type Meta = {
  intentLinks: Record<string, string> | null;
  provider: string | null;
};

export default function CartClient() {
  const { items, count, subtotal, add, setQty, remove, clear } = useCart();
  const ui = useSiteUI();
  const products = useProducts();

  const [placed, setPlaced] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [upiLink, setUpiLink] = useState<string | null>(null);
  const [upiMeta, setUpiMeta] = useState<Meta | null>(null);
  const [promoDraft, setPromoDraft] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    payment: "upi_qr" as PaymentMethod,
  });

  const t = ui.totals(subtotal);

  const rows = useMemo(
    () =>
      items.flatMap((item) => {
        const catalogProduct = products.find((p) => p.id === item.id);
        if (!catalogProduct) return [];
        const sp = toSiteProductLoose(catalogProduct);
        return [{ item, cat: catalogProduct, sp, unit: packPrice(catalogProduct, item.pack) }];
      }),
    [items, products]
  );

  // Fresh key whenever the cart contents change, stable across retries of the
  // same cart (so a double-click or network retry can't create two orders).
  const cartSig = items.map((i) => `${i.id}:${i.pack ?? ""}:${i.qty}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-key on cart change, not on every render
  const idempotencyKey = useMemo(() => newIdempotencyKey(), [cartSig]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setPlacing(true);
    setError(null);
    const payload = {
      items: items.map((i) => ({
        productId: i.id,
        qty: i.qty,
        ...(i.pack ? { pack: i.pack } : {}),
      })),
      customer: { name: form.name, phone: form.phone, email: form.email || undefined },
      address: {
        address: form.address,
        landmark: form.landmark,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      },
      payment: form.payment,
      ...(ui.promo ? { promo: SITE.promoCode } : {}),
      idempotencyKey,
    };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "We couldn't place your order. Please try again.");
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl as string;
        return;
      }
      setOrderId(data.orderId);
      setUpiLink(data.upiLink ?? null);
      setUpiMeta(
        data.upiIntentLinks
          ? { intentLinks: data.upiIntentLinks, provider: data.upiProvider ?? null }
          : null
      );
      setPlaced(true);
      ui.toast("Order placed — payment confirm karte hi dispatch ∞");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  // ── Returning from PhonePe hosted checkout ───────────────────────────────
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnStatus, setReturnStatus] = useState<"checking" | "paid" | "pending" | "failed">(
    "checking"
  );
  const [returnAmount, setReturnAmount] = useState<number | null>(null);

  useEffect(() => {
    const oid = new URLSearchParams(window.location.search).get("order");
    if (!oid) return;
    let cancelled = false;
    let tries = 0;
    const poll = async () => {
      tries += 1;
      try {
        const res = await fetch(`/api/payments/phonepe/status/${oid}`, { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        if (typeof data.amount === "number") setReturnAmount(data.amount / 100);
        if (data.paid) {
          setReturnStatus("paid");
          clear();
          return;
        }
        if (String(data.state ?? "").toUpperCase() === "FAILED") {
          setReturnStatus("failed");
          return;
        }
        setReturnStatus("pending");
      } catch {
        if (!cancelled) setReturnStatus("pending");
      }
      if (!cancelled && tries < 5) setTimeout(poll, 3000);
    };
    window.setTimeout(() => {
      if (cancelled) return;
      setReturnOrderId(oid);
      void poll();
    }, 0);
    return () => {
      cancelled = true;
    };
  }, [clear]);

  if (returnOrderId) {
    const ref = returnOrderId.slice(0, 8).toUpperCase();
    const paid = returnStatus === "paid";
    const failed = returnStatus === "failed";
    return (
      <section>
        <div className="wrap" style={{ maxWidth: 720 }}>
          <div className="love-card">
            <span className="serif-i" style={{ fontSize: "2.4rem", color: "var(--red)" }}>
              {paid ? "∞" : failed ? "×" : "…"}
            </span>
            <h3>{paid ? "Order placed!" : failed ? "Payment failed" : "Confirming your payment…"}</h3>
            <p>Order #{ref}</p>
            {returnAmount !== null && (
              <p style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--ink)" }}>
                {INR(returnAmount)}
              </p>
            )}
            <p>
              {paid
                ? "Thank you! Your payment was received and your order is confirmed. We'll start crafting it right away."
                : failed
                  ? "The payment didn't go through — no money was deducted. You can retry checkout whenever you're ready."
                  : "We're waiting for PhonePe to confirm this payment. It usually takes a few seconds."}
            </p>
            <p style={{ display: "flex", gap: ".7rem", justifyContent: "center", flexWrap: "wrap" }}>
              {paid ? (
                <Link className="btn btn-dark" href="/shop">
                  Continue shopping
                </Link>
              ) : failed ? (
                <Link className="btn btn-dark" href="/cart">
                  Try again
                </Link>
              ) : (
                <button className="btn btn-dark" type="button" onClick={() => window.location.reload()}>
                  Refresh status
                </button>
              )}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (rows.length === 0) {
    return (
      <section>
        <div className="wrap" style={{ maxWidth: 720 }}>
          <div className="love-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/azesaman.png" alt="AZESAMAN" />
            <h1 style={{ fontSize: "2.2rem", fontFamily: "var(--serif)", fontWeight: 600 }}>
              Cart khaali hai
            </h1>
            <p>
              Looks like you haven&apos;t added anything yet. Biscoff pinata ₹130? Mango bar ₹180?
              Go grab some handcrafted goodness.
            </p>
            <p style={{ display: "flex", gap: ".7rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link className="btn btn-red" href="/shop">
                Browse products
              </Link>
              <button className="btn btn-outline" type="button" onClick={ui.openGuide}>
                AZESAMAN, suggest karo
              </button>
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="cat-hero cat-shop">
        <div className="wrap">
          <p className="eyebrow" style={{ color: "var(--butter)" }}>
            Your basket
          </p>
          <h1>
            Your <em>cart</em>
          </h1>
          <p>
            {count} {count === 1 ? "item" : "items"} · Secure checkout — UPI QR / PhonePe. ₹500+ par
            delivery FREE.
          </p>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="split" style={{ alignItems: "start", gap: "2.4rem" }}>
            <div>
              {rows.map(({ item, sp, unit }) => {
                const variant = sp
                  ? sp.variants.find((v) => v.pack === item.pack) ?? sp.variants[0]
                  : null;
                const label = item.pack ?? variant?.label ?? "";
                return (
                  <div className="cart-item" key={cartKey(item.id, item.pack)}>
                    <div className="cart-thumb">
                      {sp ? (
                        <Media p={sp} />
                      ) : (
                        <div className="pack-art">
                          <span className="pa-brand">Azesa</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <b>
                        <Link href={`/shop/${item.id}`}>{sp?.name ?? item.id}</Link>
                      </b>
                      <small style={{ display: "block", color: "var(--muted)", margin: ".15rem 0 .5rem" }}>
                        {INR(unit)} each{label ? ` · ${label}` : ""}
                      </small>
                      <span className="qty">
                        <button
                          type="button"
                          aria-label={`Decrease ${sp?.name ?? item.id} quantity`}
                          onClick={() => setQty(item.id, item.qty - 1, item.pack)}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${sp?.name ?? item.id} quantity`}
                          onClick={() => add(item.id, 1, item.pack)}
                        >
                          +
                        </button>
                      </span>{" "}
                      <button
                        className="remove"
                        type="button"
                        onClick={() => remove(item.id, item.pack)}
                      >
                        Remove
                      </button>
                    </div>
                    <span className="cart-price">{INR(unit * item.qty)}</span>
                  </div>
                );
              })}
              <p style={{ marginTop: "1.2rem" }}>
                <Link href="/shop" style={{ fontWeight: 800, color: "var(--red)" }}>
                  ← Continue shopping
                </Link>
              </p>

              {/* ── Checkout form ─────────────────────────────────────────── */}
              {!placed && (
                <form onSubmit={handlePlaceOrder} style={{ marginTop: "2rem" }}>
                  <p className="eyebrow">Secure checkout</p>
                  <h2 style={{ fontSize: "clamp(1.8rem,3.4vw,2.4rem)", marginBottom: "1.2rem" }}>
                    Almost <em>there</em>
                  </h2>

                  <p style={{ fontWeight: 800, margin: "0 0 .5rem" }}>Contact</p>
                  <div className="row">
                    <label>
                      Full name
                      <input required value={form.name} onChange={set("name")} placeholder="Full name" autoComplete="name" />
                    </label>
                    <label>
                      Phone
                      <input required value={form.phone} onChange={set("phone")} type="tel" inputMode="tel" placeholder="Phone" autoComplete="tel" />
                    </label>
                  </div>
                  <label>
                    Email (optional)
                    <input value={form.email} onChange={set("email")} type="email" placeholder="you@example.com" autoComplete="email" />
                  </label>

                  <p style={{ fontWeight: 800, margin: "1rem 0 .5rem" }}>Delivery address</p>
                  <label>
                    Flat / house no., street, area
                    <input required value={form.address} onChange={set("address")} placeholder="Flat / house no., street, area" autoComplete="street-address" />
                  </label>
                  <label>
                    Landmark (optional)
                    <input value={form.landmark} onChange={set("landmark")} placeholder="Landmark (optional)" />
                  </label>
                  <div className="row">
                    <label>
                      City
                      <input required value={form.city} onChange={set("city")} placeholder="City" autoComplete="address-level2" />
                    </label>
                    <label>
                      State
                      <input required value={form.state} onChange={set("state")} placeholder="State" autoComplete="address-level1" />
                    </label>
                  </div>
                  <label>
                    PIN code
                    <input required value={form.pincode} onChange={set("pincode")} inputMode="numeric" placeholder="PIN" autoComplete="postal-code" />
                  </label>

                  <p style={{ fontWeight: 800, margin: "1rem 0 .5rem" }}>Payment</p>
                  <div className="pay-row">
                    {(
                      [
                        ["upi_qr", "UPI · Scan & Pay"],
                        ["phonepe", "Pay Online · PhonePe"],
                      ] as const
                    ).map(([valKey, label]) => (
                      <button
                        key={valKey}
                        className="pay"
                        type="button"
                        aria-pressed={form.payment === valKey}
                        onClick={() => setForm((f) => ({ ...f, payment: valKey }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="delivery-info">
                    {form.payment === "upi_qr"
                      ? `Order place karne par UPI QR milega — scan karke ${INR(t.total)} pay karo. Payment confirm hote hi order dispatch.`
                      : `PhonePe payment page par redirect hoga — ${INR(t.total)} pay karo, phir yahin confirmation dikhega.`}
                    <small>
                      {t.delivery === 0
                        ? "₹500+ order — delivery FREE. Katihar same-day, bahar 7–9 din."
                        : `Delivery ${INR(t.delivery)} (₹500+ par FREE). Katihar same-day, bahar 7–9 din.`}
                    </small>
                  </div>

                  {error && (
                    <p className="summary-box" role="alert" style={{ borderColor: "var(--red)" }}>
                      {error}
                    </p>
                  )}

                  <button
                    className="btn btn-red"
                    type="submit"
                    disabled={placing}
                    style={{ width: "100%", marginTop: "1rem" }}
                  >
                    {placing ? "Placing order…" : `Place order · ${INR(t.total)}`}
                  </button>
                  <p className="form-note" style={{ textAlign: "center", marginTop: ".8rem" }}>
                    By placing this order you agree to our{" "}
                    <Link href="/terms" style={{ textDecoration: "underline" }}>
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link href="/shipping" style={{ textDecoration: "underline" }}>
                      Shipping
                    </Link>{" "}
                    and{" "}
                    <Link href="/refund" style={{ textDecoration: "underline" }}>
                      Refund &amp; Cancellation
                    </Link>{" "}
                    policies.
                  </p>
                </form>
              )}

              {/* ── Order placed ──────────────────────────────────────────── */}
              {placed && (
                <div style={{ marginTop: "2rem" }}>
                  <p className="eyebrow">Order placed</p>
                  <h2 style={{ fontSize: "clamp(1.8rem,3.4vw,2.4rem)", marginBottom: ".8rem" }}>
                    Thank you, <em>{form.name || "chocolate lover"}</em>
                  </h2>
                  {orderId && (
                    <p className="form-note">
                      Order <b>#{orderId.slice(0, 8).toUpperCase()}</b> · confirmation {form.phone || form.email || "your contact"}{" "}
                      par.
                    </p>
                  )}
                  <p className="form-note">
                    We&apos;ll deliver {count} {count === 1 ? "item" : "items"} to {form.address || "your address"}
                    {form.city ? `, ${form.city}` : ""}.
                  </p>

                  {form.payment === "upi_qr" && upiLink && orderId && (
                    <SiteQr
                      amount={t.total}
                      orderRef={orderId.slice(0, 8).toUpperCase()}
                      upiLink={upiLink}
                      intentLinks={upiMeta?.intentLinks}
                      provider={upiMeta?.provider ?? undefined}
                    />
                  )}

                  <div className="totals" style={{ marginTop: "1.2rem" }}>
                    <div className="grand">
                      <span>Total</span>
                      <span>{INR(t.total)}</span>
                    </div>
                    <div>
                      <span>Payment</span>
                      <span style={{ fontWeight: 800 }}>UPI</span>
                    </div>
                  </div>

                  <button
                    className="btn btn-dark"
                    type="button"
                    style={{ width: "100%" }}
                    onClick={() => {
                      setPlaced(false);
                      setOrderId(null);
                      setUpiLink(null);
                      setUpiMeta(null);
                      setForm((f) => ({
                        ...f,
                        name: "",
                        phone: "",
                        email: "",
                        address: "",
                        landmark: "",
                        city: "",
                        state: "",
                        pincode: "",
                      }));
                      clear();
                    }}
                  >
                    Done
                  </button>
                </div>
              )}
            </div>

            {/* ── Summary ───────────────────────────────────────────────── */}
            <aside className="box-summary" style={{ position: "sticky", top: "110px" }}>
              <p className="eyebrow" style={{ color: "var(--butter)" }}>
                Order summary
              </p>
              <h3>
                {count} {count === 1 ? "item" : "items"}
              </h3>
              <form
                className="promo"
                onSubmit={(e) => {
                  e.preventDefault();
                  ui.applyPromo(promoDraft);
                }}
              >
                <input
                  placeholder={SITE.promoCode}
                  aria-label="Promo code"
                  value={promoDraft}
                  onChange={(e) => setPromoDraft(e.target.value)}
                />
                <button type="submit">Apply</button>
              </form>
              <div className="totals">
                <div>
                  <span>Subtotal</span>
                  <span>{INR(t.sub)}</span>
                </div>
                {t.discount > 0 && (
                  <div className="save">
                    <span>
                      {SITE.promoCode} ({SITE.promoPct}% off)
                    </span>
                    <span>−{INR(t.discount)}</span>
                  </div>
                )}
                <div>
                  <span>Delivery</span>
                  <span>{t.delivery === 0 ? <span className="free-badge">FREE</span> : INR(t.delivery)}</span>
                </div>
                <div className="grand">
                  <span>Total</span>
                  <span>{INR(t.total)}</span>
                </div>
              </div>
              <p className="hs-free" style={{ background: "rgba(255,250,240,.07)", borderRadius: 14, padding: ".7rem .9rem", color: "#e8d5ba", fontSize: ".85rem" }}>
                {t.delivery === 0
                  ? "∞ Delivery FREE — Katihar same-day · bahar 7–9 din"
                  : `₹500+ par delivery FREE — abhi ${INR(SITE.freeDeliveryOver - t.payable)} aur`}
              </p>
              <p className="form-note" style={{ color: "#e8d5ba", marginTop: ".8rem" }}>
                FSSAI Lic. {SITE.fssai} · WhatsApp {SITE.whatsappDisplay}
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
