import type { ReactNode } from "react";
import "./site.css";
import { CartProvider } from "@/context/CartContext";
import { SiteUIProvider } from "@/context/SiteUI";
import SiteShell from "@/components/site/SiteShell";

/**
 * Storefront layout — the new AZESA design system.
 * `site.css` is loaded here (not in the root layout) so the admin panel keeps
 * its own Tailwind styling untouched.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <SiteUIProvider>
        <SiteShell>{children}</SiteShell>
      </SiteUIProvider>
    </CartProvider>
  );
}
