import type { Metadata } from "next";
import CartClient from "@/components/site/CartClient";

export const metadata: Metadata = {
  title: "Cart & Checkout — AZESA Chocolates",
  description:
    "Your AZESA basket — handcrafted chocolates, pinatas, cookies and hampers from Katihar, Bihar. Secure checkout with UPI QR / PhonePe. ₹500+ par delivery FREE.",
};

export default function CartPage() {
  return <CartClient />;
}
