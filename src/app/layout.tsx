import type { Metadata } from "next";
import {
  // Storefront fonts (new design)
  Anton,
  Cormorant_Garamond,
  Jost,
  // Admin panel fonts (unchanged)
  Lilita_One,
  DM_Sans,
  Pacifico,
} from "next/font/google";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const cormorant = Cormorant_Garamond({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
});
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

const lilitaOne = Lilita_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-lilita",
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-pacifico" });

export const metadata: Metadata = {
  metadataBase: new URL("https://azesa-chocolates.vercel.app"),
  title: "AZESA Chocolates — Taste The Infinity | Handcrafted in Katihar, Bihar",
  description:
    "Handcrafted chocolates, crack-open pinatas, cookies, bundles and custom hampers from Katihar, Bihar. Bars ₹180, pinatas from ₹100, hampers from ₹500. ₹500+ par delivery FREE.",
  openGraph: {
    title: "AZESA Chocolates — Taste The Infinity",
    description:
      "Handcrafted chocolates, pinatas, cookies and hampers from Katihar, Bihar. ₹500+ par delivery FREE.",
    images: [{ url: "/site/hero-mango.jpg", width: 896, height: 1195, alt: "Azesa Mango Dark Chocolate" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${cormorant.variable} ${jost.variable} ${lilitaOne.variable} ${dmSans.variable} ${pacifico.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
