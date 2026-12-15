"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart, cartKey } from "@/context/CartContext";
import { packPrice } from "@/lib/catalog";
import { useProducts } from "@/lib/useProducts";
import QtyStepper from "@/components/QtyStepper";
import Button from "@/components/ui/Button";

type PaymentMethod = "upi_qr" | "phonepe";
import UPIQr from "@/components/upi/UPIQr";

export default function CartClient() {
  const { items, count, subtotal, add, setQty, remove, clear } = useCart();
  const products = useProducts();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [upiLink, setUpiLink] = useState<string | null>(null);
  const [upiMeta, setUpiMeta] = useState<{
    intentLinks: Record<string, string> | null;
    provider: string | null;
  } | null>(null);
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

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacing(true);
    setError(null);
    const payload = {
      items: items.map((i) => ({ productId: i.id, qty: i.qty, ...(i.pack ? { pack: i.pack } : {}) })),
      customer: { name: form.name, phone: form.phone, email: form.email || undefined },
      address: {
        address: form.address,
        landmark: form.landmark,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      },
      payment: form.payment,
    };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "We couldn't place your order. Please try again.");

      // PhonePe hosted checkout: hand the customer over to PhonePe's payment page.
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const handleDone = () => {
    setCheckoutOpen(false);
    setPlaced(false);
    setOrderId(null);
    setUpiLink(null);
    setForm((f) => ({ ...f, name: "", phone: "", email: "", address: "", landmark: "", city: "", state: "", pincode: "" }));
    clear();
  };

  const rows = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? [{ item, product, unit: packPrice(product, item.pack) }] : [];
  });

  // ── Returning from PhonePe hosted checkout ─────────────────────────────
  // PhonePe redirects the customer back to /cart?order=<id>. Poll the status
  // endpoint and show a real confirmation screen instead of an empty cart.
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

    // Deferred so no state is set synchronously inside the effect body.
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
      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-lg px-6 text-center">
          <div
            className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-brand-dark ${
              paid ? "bg-brand-yellow" : "bg-[#fbf7ee]"
            }`}
          >
            {paid ? (
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1c1109" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : failed ? (
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1c1109" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M15 9l-6 6M9 9l6 6" />
              </svg>
            ) : (
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1c1109" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            )}
          </div>

          <h1 className="mt-6 font-heading text-3xl font-black tracking-[-0.02em] text-brand-dark md:text-4xl">
            {paid ? "Order placed!" : failed ? "Payment failed" : "Confirming your payment…"}
          </h1>

          <p className="mt-2 font-heading text-sm font-black uppercase tracking-[0.18em] text-brand-dark/50">
            Order #{ref}
          </p>

          {returnAmount !== null && (
            <p className="mt-4 font-heading text-2xl font-black text-brand-dark">
              ₹{returnAmount.toLocaleString("en-IN")}
            </p>
          )}

          <p className="mt-4 text-brand-dark/65">
            {paid
              ? "Thank you! Your payment was received and your order is confirmed. We'll start crafting it right away."
              : failed
                ? "The payment didn't go through — no money was deducted. You can retry checkout whenever you're ready."
                : "We're waiting for PhonePe to confirm this payment. It usually takes a few seconds."}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {paid ? (
              <Button href="/shop">Continue shopping</Button>
            ) : failed ? (
              <Button href="/cart">Try again</Button>
            ) : (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-brand-dark bg-brand-cream px-5 py-2 font-heading text-sm uppercase tracking-wide text-brand-dark shadow-[3px_3px_0_0_#1c1109] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:bg-brand-dark hover:text-brand-cream hover:shadow-none"
              >
                Refresh status
              </button>
            )}
          </div>

          {paid && (
            <p className="mt-6 text-xs font-semibold text-brand-dark/45">
              A confirmation will reach you on the contact number you provided.
            </p>
          )}
        </div>
      </section>
    );
  }

  if (rows.length === 0) {
    return (
      <section className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-xl px-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] shadow-[4px_4px_0_0_#1c1109]">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1c1109" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
          <p className="mb-2 mt-8 font-heading text-sm font-black uppercase tracking-[0.15em] text-[#f47920]">
            Your basket
          </p>
          <h1 className="font-heading text-4xl font-black tracking-[-0.02em] text-brand-dark md:text-5xl">
            Your cart is empty
          </h1>
          <p className="mt-4 text-brand-dark/60">
            Looks like you haven&apos;t added anything yet. Go grab some handcrafted goodness.
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/shop">Browse products</Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-10 flex flex-col items-start gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 font-heading text-sm font-black uppercase tracking-[0.15em] text-[#f47920]">
              Your basket
            </p>
            <h1 className="font-heading text-4xl font-black tracking-[-0.02em] text-brand-dark md:text-5xl">
              Cart
            </h1>
          </div>
          <span className="mb-1 hidden font-heading text-sm font-black uppercase tracking-[0.1em] text-[#9a4600] md:inline-block">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-4">
            {rows.map(({ item, product, unit }) => (
              <div
                key={cartKey(item.id, item.pack)}
                className="rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] p-4"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/shop/${product.id}`}
                    className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-brand-dark bg-white"
                  >
                    {product.image && (
                                          <Image
                                            src={product.image}
                                            alt={product.name}
                                            width={96}
                                            height={96}
                                            loading="lazy"
                                            decoding="async"
                                            className="h-full w-full object-contain p-2"
                                          />
                                        )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shop/${product.id}`}
                      className="font-heading text-lg leading-tight text-brand-dark transition-colors hover:text-brand-orange"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm font-semibold text-brand-dark/65">
                      ₹{unit}{item.pack ? ` · ${item.pack}` : ""} each
                    </p>
                  </div>

                  <QtyStepper
                    qty={item.qty}
                    onDec={() => setQty(item.id, item.qty - 1, item.pack)}
                    onInc={() => add(item.id, 1, item.pack)}
                  />

                  <div className="hidden w-24 text-right font-heading text-lg text-brand-dark sm:block">
                    ₹{unit * item.qty}
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${product.name} from cart`}
                    onClick={() => remove(item.id, item.pack)}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-brand-dark text-xl leading-none text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}

            <Link
              href="/shop"
              className="mt-2 inline-flex w-fit items-center gap-2 font-heading text-sm font-black uppercase tracking-[0.12em] text-[#9a4600] transition-colors hover:text-brand-orange"
            >
              ← Continue shopping
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] p-6 shadow-[4px_4px_0_0_#1c1109] lg:sticky lg:top-28">
            <h2 className="font-heading text-2xl font-black text-brand-dark">Order summary</h2>
            <div className="mt-5 space-y-3 text-brand-dark/70">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-heading text-brand-dark">₹{subtotal}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="font-heading text-[#16a34a]">FREE</span>
              </div>
              <div className="my-4 h-px bg-brand-dark/15" />
              <div className="flex items-center justify-between text-lg">
                <span className="font-heading text-brand-dark">Total</span>
                <span className="font-heading text-brand-dark">₹{subtotal}</span>
              </div>
            </div>
            <Button className="mt-6 w-full justify-center" onClick={() => setCheckoutOpen(true)}>
              Checkout · ₹{subtotal}
            </Button>
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-brand-dark/50">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
              Free shipping on all orders
            </p>
          </div>
        </div>
      </div>

      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
          className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-[#1c1109]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && !placed && setCheckoutOpen(false)}
        >
          <div className="w-full max-w-lg rounded-3xl border-2 border-brand-dark bg-brand-cream p-7 shadow-[6px_6px_0_0_#1c1109] md:p-9">
            {placed ? (
              <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-brand-dark bg-brand-yellow">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1c1109" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <h2 className="mt-6 font-heading text-3xl font-black text-brand-dark">Order placed!</h2>
                {orderId && (
                  <p className="mt-2 inline-block rounded-full border border-brand-dark/20 bg-white px-4 py-1 font-heading text-xs font-black uppercase tracking-[0.15em] text-brand-dark">
                    Order #{orderId.slice(0, 8).toUpperCase()}
                  </p>
                )}
                <p className="mt-3 text-brand-dark/70">
                  Thank you, {form.name || "chocolate lover"}. A confirmation has been sent to{" "}
                  <span className="font-semibold text-brand-dark">{form.phone || form.email || "your contact"}</span>.
                </p>
                <div className="mt-2 flex items-center justify-center gap-2 text-brand-dark/70">
                  <span>
                    We&apos;ll deliver{" "}
                    <b className="font-semibold text-brand-dark">{count} {count === 1 ? "item" : "items"}</b> to{" "}
                    {form.address || "your address"} {form.city ? `, ${form.city}` : ""}.
                  </span>
                  <Link
                    href="/cart"
                    aria-label="View cart"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-brand-dark text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                  </Link>
                </div>

                {form.payment === "upi_qr" && upiLink && orderId && (
                  <div className="mt-6">
                    <UPIQr
                      amount={subtotal}
                      orderRef={orderId.slice(0, 8).toUpperCase()}
                      upiLink={upiLink}
                      intentLinks={upiMeta?.intentLinks}
                      provider={upiMeta?.provider ?? undefined}
                    />
                    <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-brand-dark/55">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                      Pay via any UPI app. Your order stays pending until we confirm the receipt.
                    </p>
                  </div>
                )}

                <div className="mt-6 rounded-2xl border border-brand-dark/15 bg-white p-4 text-left">
                  <div className="flex justify-between text-brand-dark/70"><span>Total</span><span className="font-heading text-brand-dark">₹{subtotal}</span></div>
                  <div className="mt-1 flex justify-between text-brand-dark/70"><span>Payment</span><span className="font-heading uppercase text-brand-dark">UPI</span></div>
                </div>
                <Button className="mt-7 w-full justify-center" onClick={handleDone}>
                  Done
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-heading text-sm font-black uppercase tracking-[0.15em] text-[#f47920]">Secure checkout</p>
                    <h2 id="checkout-title" className="mt-1 font-heading text-2xl font-black text-brand-dark md:text-3xl">
                      Almost there
                    </h2>
                  </div>
                  <button
                    type="button"
                    aria-label="Close checkout"
                    onClick={() => setCheckoutOpen(false)}
                    className="cursor-pointer rounded-full border-2 border-brand-dark px-2.5 text-xl leading-none text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handlePlaceOrder} className="mt-6 space-y-5">
                  <fieldset className="space-y-3">
                    <legend className="mb-1 font-heading text-sm font-black uppercase tracking-wide text-brand-dark">Contact</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input required value={form.name} onChange={set("name")} placeholder="Full name" className="input" />
                      <input required value={form.phone} onChange={set("phone")} type="tel" placeholder="Phone" className="input" />
                    </div>
                    <input value={form.email} onChange={set("email")} type="email" placeholder="Email (optional)" className="input" />
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="mb-1 font-heading text-sm font-black uppercase tracking-wide text-brand-dark">Delivery address</legend>
                    <input required value={form.address} onChange={set("address")} placeholder="Flat / house no., street, area" className="input" />
                    <input value={form.landmark} onChange={set("landmark")} placeholder="Landmark (optional)" className="input" />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input required value={form.city} onChange={set("city")} placeholder="City" className="input" />
                      <input required value={form.state} onChange={set("state")} placeholder="State" className="input" />
                      <input required value={form.pincode} onChange={set("pincode")} inputMode="numeric" placeholder="PIN" className="input" />
                    </div>
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="mb-1 font-heading text-sm font-black uppercase tracking-wide text-brand-dark">Payment</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {([
                        ["upi_qr", "UPI · Scan & Pay"],
                        ["phonepe", "Pay Online · PhonePe"],
                      ] as const).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, payment: val }))}
                          className={`cursor-pointer rounded-xl border-2 px-3 py-2 font-heading text-xs font-black uppercase tracking-wide transition-colors ${
                            form.payment === val
                              ? "border-brand-dark bg-brand-dark text-brand-cream"
                              : "border-brand-dark/25 bg-white text-brand-dark hover:border-brand-dark"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <p className="rounded-xl bg-white px-3 py-2 text-sm text-brand-dark/70">
                      You&apos;ll get a UPI QR to scan and pay ₹{subtotal} after placing your order. We&apos;ll
                      confirm on receipt.
                    </p>
                  </fieldset>

                  <div className="my-4 h-px bg-brand-dark/15" />
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-brand-dark">Total</span>
                    <span className="font-heading text-2xl font-black text-brand-dark">₹{subtotal}</span>
                  </div>

                  {error && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={placing}
                    className="mt-4 w-full cursor-pointer rounded-full border-2 border-brand-dark bg-brand-cream px-6 py-3.5 font-heading text-base font-black uppercase tracking-wide text-brand-dark shadow-[3px_3px_0_0_#1c1109] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:bg-brand-dark hover:text-brand-cream hover:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:bg-brand-cream disabled:hover:text-brand-dark disabled:hover:shadow-[3px_3px_0_0_#1c1109]"
                  >
                    {placing ? "Placing order…" : `Place order · ₹${subtotal}`}
                  </button>
                  <p className="mt-3 text-center text-[11px] font-semibold text-brand-dark/65">
                    By placing this order you agree to our{" "}
                    <Link href="/terms" className="cursor-pointer underline decoration-brand-dark/30 hover:text-brand-orange">
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link href="/shipping" className="cursor-pointer underline decoration-brand-dark/30 hover:text-brand-orange">
                      Shipping
                    </Link>{" "}
                    and{" "}
                    <Link href="/refund" className="cursor-pointer underline decoration-brand-dark/30 hover:text-brand-orange">
                      Refund &amp; Cancellation
                    </Link>{" "}
                    policies.
                  </p>
                  <p className="text-center text-[11px] font-semibold text-brand-dark/65">
                    Pay by scanning the UPI QR after placing your order. Your order stays pending until we confirm the payment.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}