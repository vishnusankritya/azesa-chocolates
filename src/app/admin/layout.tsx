import type { ReactNode } from "react";
import "../globals.css";

/**
 * Admin-only layout: keeps the existing Tailwind-styled dashboard working
 * while the storefront uses its own design system (site.css).
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="font-sans antialiased">{children}</div>;
}
