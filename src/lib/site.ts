// ─────────────────────────────────────────────────────────────────────────────
// New AZESA storefront — shared (client-safe) config + catalogue adapter.
// Values transcribed from the static design build (Aadarsh, 2026-12-16):
// phone/FSSAI/address updated, bundles + hamper add-ons are real DB products.
// ─────────────────────────────────────────────────────────────────────────────
import type { CatalogProduct } from "@/lib/catalog";

export const SITE = {
  brand: "AZESA Chocolates",
  tagline: "Taste The Infinity",
  city: "Katihar, Bihar",
  founded: 2021,
  instagram: "azesa_chocolates",
  instagramUrl: "https://www.instagram.com/azesa_chocolates/",
  domain: "azesachocolates.com",
  whatsappNumber: "918210557306",
  whatsappDisplay: "+91 82105 57306",
  fssai: "20424351000389",
  address: "39-0120, Gami Tola, Katihar, Bihar 854105",
  hours: "10am–10pm, every day",
  /** Free delivery at/above this subtotal; below it we add the delivery charge. */
  freeDeliveryOver: 500,
  deliveryChargeBelow500: 79,
  seasonalBadge: "Festive gifting open",
  shippingNote:
    "₹500+ orders par delivery FREE — Katihar mein same-day, Katihar ke bahar 7–9 din. ₹500 se kam ke orders par delivery charge ₹79.",
  promoCode: "AZESA10",
  promoPct: 10,
  /** Copyright year — static so SSR and the client always render the same text. */
  year: "2026",
} as const;

export const INR = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const waLink = (text: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;

// ── Testimonials & Instagram reviews (from the new design config) ────────────
export const TESTIMONIALS = [
  {
    name: "Priya S.",
    place: "Mumbai",
    quote:
      "Finally a chocolate brand that actually tastes real. The Dark Sea Salt bar is unreal — you can taste the difference in every bite.",
  },
  {
    name: "Rajan M.",
    place: "Tanishq, Patna",
    quote:
      "Ordered 200 boxes for Diwali gifting at our dealership. Every box was perfect. Our clients were genuinely impressed.",
  },
  {
    name: "Anika R.",
    place: "Bengaluru",
    quote:
      "The Rose Cardamom bar is something else. You can taste that it's made with real ingredients.",
  },
  {
    name: "Vikram T.",
    place: "Delhi",
    quote: "Made in India and actually premium quality — Azesa proves it can be done.",
  },
] as const;

export const IG_REVIEWS = [
  {
    quote:
      "yasss babe, and I'm already obsessed with these cookies 🍪 These cookies deserve all the love 💗 So yummy! Must try it 💕",
    who: "Instagram customer review",
    about: "AZESA Cookies",
    wide: true,
    url: "https://www.instagram.com/stories/highlights/18112148569850323/?story_media_id=3897721530570415392",
  },
  {
    quote: "Better than anything I've had, this is pure luxury! From Bihar to you 💕",
    who: "Instagram customer review",
    about: "AZESA chocolate boxes",
    url: "https://www.instagram.com/stories/highlights/17913151353299570/?story_media_id=3835813336730096247",
  },
  {
    quote:
      "New launch Kunfa Chocolate is very tasty. Everyone should try it at least once. Highly recommended! so good ❤️",
    who: "@two_heart_hampers",
    about: "Kunafa Piñata",
    url: "https://www.instagram.com/stories/highlights/18157504759416342/?story_media_id=3789680757284465784",
  },
  {
    quote: "Amazing Kunafa Piñata by @azesa_chocolates",
    who: "Instagram customer review",
    about: "Kunafa Piñata vlog",
    url: "https://www.instagram.com/stories/highlights/18157504759416342/?story_media_id=3823741417475427381",
  },
] as const;

export const IG_STORY = {
  name: "Archie Singh × AZESA",
  about: "Instagram story — AZESA boxes ke saath",
  url: "https://www.instagram.com/stories/highlights/17913151399570/?story_media_id=3844408432514333448",
} as const;

// ── Category labels ──────────────────────────────────────────────────────────
export type SiteCat = "bars" | "pinatas" | "cookies" | "bundles";
export const CAT_LABEL: Record<SiteCat, string> = {
  bars: "Chocolate Bars",
  pinatas: "Chocolate Pinatas",
  cookies: "Cookies",
  bundles: "Bundles & Hampers",
};

// ── Bundle compositions (our DB slugs + optional pack labels) ────────────────
/** Bars available for the Six-Bar Panorama picker (all 7). */
export const BAR_SLUGS = [
  "mango",
  "cookie-cream",
  "cranberry",
  "thandai",
  "valentines-coffee",
  "strawberry-sunrise",
  "biscoff-bar",
];

export const BUNDLE_INSIDE: Record<string, { slug: string; pack?: string; qty?: number }[]> = {
  "six-bar-panorama": [
    { slug: "mango" },
    { slug: "cranberry" },
    { slug: "valentines-coffee" },
    { slug: "biscoff-bar" },
    { slug: "strawberry-sunrise" },
    { slug: "thandai" },
  ],
  "pinata-party": [
    { slug: "cookie-pinata", pack: "Pack of 5" },
    { slug: "biscoff", pack: "Pack of 4" },
    { slug: "kunafa-pinata", pack: "Pack of 3" },
    { slug: "strawberry-tiramisu", pack: "Pack of 5" },
  ],
  "cookie-set": [
    { slug: "choc-chip" },
    { slug: "love-cookies" },
    { slug: "coffee-berry-gud" },
    { slug: "makhana-cookies" },
  ],
  "chhota-tohfa-hamper": [
    { slug: "biscoff-bar" },
    { slug: "kunafa-pinata" },
    { slug: "coffee-berry-gud" },
  ],
  "mehfil-hamper": [
    { slug: "mango" },
    { slug: "biscoff-bar" },
    { slug: "thandai" },
    { slug: "cookie-pinata", pack: "Pack of 5" },
  ],
  "shaandaar-hamper": [
    { slug: "mango" },
    { slug: "cranberry" },
    { slug: "valentines-coffee" },
    { slug: "biscoff-bar" },
    { slug: "strawberry-tiramisu", pack: "Pack of 5" },
    { slug: "makhana-cookies" },
    { slug: "cookie-pinata" },
  ],
};

export const PICK_SIX_SLUG = "six-bar-panorama";

// ── Hamper add-ons (real DB products, type "addon") ──────────────────────────
export const ADDON_SLUGS = ["addon-keychain", "addon-crochet-rose", "addon-custom-photo"];
export const BOX_SLUGS = ["box-cardboard", "box-wooden"];

// ── Product mapping ──────────────────────────────────────────────────────────
export type SiteVariant = { label: string; price: number; pack?: string };

export type SiteProduct = {
  id: string;
  name: string;
  cat: SiteCat;
  /** Type in DB (chocolate / cookie / pinata / bundle / hamper) */
  dbType: string;
  badge: string;
  meta: string;
  desc: string;
  notes: string[];
  img?: string;
  /** packaging-art placeholder colours */
  color: string;
  ink: string;
  variants: SiteVariant[];
  soldOut: boolean;
  /** Admin-entered "What's inside" list (hampers / custom bundles). */
  contents?: string[];
};

export function inkFor(color: string | undefined): string {
  const hex = (color ?? "").replace("#", "");
  if (hex.length !== 6) return "#33200f";
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62 ? "#33200f" : "#fff3e2";
}

function baseLabel(p: CatalogProduct): string {
  if (p.type === "pinata") return "1 piece";
  if (p.type === "cookie") return p.id === "love-cookies" ? "Jar · 6 pieces" : "Quantity TBC";
  if (p.type === "bundle") return "Bundle";
  if (p.type === "hamper") return "Hamper";
  return "Single bar";
}

function siteCatOf(p: CatalogProduct): SiteCat | null {
  switch (p.type) {
    case "chocolate":
      return "bars";
    case "pinata":
      return "pinatas";
    case "cookie":
      return "cookies";
    case "bundle":
    case "hamper":
      return "bundles";
    default:
      return null;
  }
}

/** Map a DB catalogue product to the new-design product model. */
export function toSiteProduct(p: CatalogProduct): SiteProduct | null {
  const cat = siteCatOf(p);
  if (!cat) return null; // add-ons are surfaced separately
  const notes = p.highlights ?? [];
  const variants: SiteVariant[] = [{ label: baseLabel(p), price: p.price }];
  for (const pk of p.packs ?? []) {
    if (pk.qty <= 1) continue;
    const save = pk.qty * p.price - pk.price;
    variants.push({
      label: `Pack of ${pk.qty}${save > 0 ? ` · Save ₹${save}` : ""}`,
      price: pk.price,
      pack: pk.label,
    });
  }
  const badge =
    p.type === "bundle" || p.type === "hamper"
      ? p.ingredient ?? "Bundle"
      : notes[0] ?? "Azesa";

  return {
    id: p.id,
    name: p.name,
    cat,
    dbType: p.type,
    badge,
    meta: p.ingredient ?? "",
    desc: p.description ?? p.tagline ?? "",
    notes,
    img: p.image,
    color: p.accentColor ?? "#e8dcc3",
    ink: inkFor(p.accentColor),
    variants,
    soldOut: p.availability === "out_of_stock" || (p.stock ?? 0) <= 0,
    ...(p.contents?.length ? { contents: p.contents } : {}),
  };
}

export function toSiteProducts(list: CatalogProduct[]): SiteProduct[] {
  return list.map(toSiteProduct).filter((x): x is SiteProduct => Boolean(x));
}

/**
 * Same shape for anything in the cart — including add-ons (keychain, crochet
 * rose, custom photo, hamper boxes) which the builder adds as real cart lines.
 */
export function toSiteProductLoose(p: CatalogProduct): SiteProduct {
  const mapped = toSiteProduct(p);
  if (mapped) return mapped;
  return {
    id: p.id,
    name: p.name,
    cat: "bundles",
    dbType: p.type,
    badge: "Add-on",
    meta: p.ingredient ?? "",
    desc: p.description ?? p.tagline ?? "",
    notes: p.highlights ?? [],
    img: p.image,
    color: p.accentColor ?? "#e8dcc3",
    ink: inkFor(p.accentColor),
    variants: [{ label: "Add-on", price: p.price }],
    soldOut: p.availability === "out_of_stock" || (p.stock ?? 0) <= 0,
  };
}

/** Add-ons (type "addon") used by the hamper builder. */
export type SiteAddon = {
  id: string;
  name: string;
  price: number;
  desc: string;
  color: string;
  ink: string;
  group: "addon" | "box";
};

export function toSiteAddons(list: CatalogProduct[]): SiteAddon[] {
  const out: SiteAddon[] = [];
  for (const p of list) {
    if (p.type !== ("addon" as CatalogProduct["type"])) continue;
    const group = BOX_SLUGS.includes(p.id) ? "box" : "addon";
    if (group === "addon" && !ADDON_SLUGS.includes(p.id)) continue;
    out.push({
      id: p.id,
      name: p.name,
      price: p.price,
      desc: p.description ?? "",
      color: p.accentColor ?? "#f3e3c2",
      ink: inkFor(p.accentColor),
      group,
    });
  }
  return out;
}

/** Delivery charge for a payable subtotal (₹500+ FREE, else ₹79). */
export function deliveryFor(payable: number): number {
  if (payable <= 0) return 0;
  return payable >= SITE.freeDeliveryOver ? 0 : SITE.deliveryChargeBelow500;
}

// ── AZESAMAN guide decision tree (slugs mapped to our DB ids) ────────────────
export type GuideRec = { slug: string; v: number; say: string };
export type GuideOpt = { label: string; sub?: string; next?: string; goto?: string; rec?: GuideRec };
export type GuideStep = { say: string; opts: GuideOpt[] };

export const GUIDE: Record<string, GuideStep> = {
  start: {
    say: "Confused ho? <b>Main help karta hoon.</b> Batao, kya lena hai?",
    opts: [
      { label: "Gift ke liye", sub: "Kisi khaas ke liye kuch khaas", next: "giftBudget" },
      { label: "Khud ke liye treat", sub: "Aaj toh banta hai", next: "treatTaste" },
      { label: "Dark chocolate pasand hai", sub: "Deep, intense, no-nonsense", next: "darkPick" },
      {
        label: "Bestseller dikhao",
        sub: "Jo sab le rahe hain, wahi",
        rec: {
          slug: "biscoff",
          v: 0,
          say: "Bestseller matlab <b>Biscoff Pinata</b> — milk chocolate, crack-open drama, sirf ₹130. Pack of 4 ₹500 mein (₹20 save) — aur ₹500 matlab delivery bhi FREE!",
        },
      },
      { label: "Budget mein best", sub: "₹100 se shuru · ₹500+ FREE delivery", next: "budgetAmt" },
    ],
  },
  giftBudget: {
    say: "Gift! Bahut badhiya. <b>Budget kitna rakha hai?</b> Ready hampers ₹500 se, ya apna hamper khud banao ₹170 se — ₹500+ par delivery FREE, Katihar same-day!",
    opts: [
      {
        label: "Build Your Own Hamper",
        sub: "Chocolates + cookies + pinatas + add-ons, apni marzi",
        goto: "/build-hamper",
      },
      {
        label: "₹500 · Chhota Tohfa",
        sub: "Bar + pinata + cookies",
        rec: {
          slug: "chhota-tohfa-hamper",
          v: 0,
          say: "<b>Chhota Tohfa Hamper ₹500</b> — Biscoff bar, Kunafa pinata aur Coffee Berry Gud cookies. Teen experiences, ek box — delivery FREE ke saath!",
        },
      },
      {
        label: "₹990 · Mehfil Hamper",
        sub: "Family evening ke liye",
        rec: {
          slug: "mehfil-hamper",
          v: 0,
          say: "<b>Mehfil Hamper ₹990</b> — 3 bars (Mango, Biscoff, Thandai) + Cookie & Cream pinata 5-pack. Pack bachat ₹50 included.",
        },
      },
      {
        label: "₹1,500 · Shaandaar",
        sub: "Impress karna hai, full power",
        rec: {
          slug: "shaandaar-hamper",
          v: 0,
          say: "<b>Shaandaar Hamper ₹1,500</b> — 4 bars, Strawberry Tiramisu pinata 5-pack, Makhana cookies aur bonus pinata. ₹150 pack bachat ke saath.",
        },
      },
      {
        label: "Bundles dikhao",
        sub: "Panorama · Pinata Party · Cookie Set",
        rec: {
          slug: "six-bar-panorama",
          v: 0,
          say: "<b>Six-Bar Panorama ₹1,080</b> — apne 6 flavours khud chuno. Party hai toh Pinata Party ₹1,850 (17 pieces), chai-time ke liye Cookie Set ₹660. Bundles page par sab hai!",
        },
      },
      { label: "Business / B2B gifting", sub: "Bulk hampers, apne brand ke liye", goto: "/b2b-gifting" },
    ],
  },
  treatTaste: {
    say: "Treat mode ON. <b>Taste kaisa pasand hai?</b>",
    opts: [
      {
        label: "Fruity & dark",
        sub: "Mango wala twist",
        rec: { slug: "mango", v: 0, say: "Toh <b>Mango Bar</b> pakka — dark chocolate, ₹180. Aam ka maza, cocoa ki depth." },
      },
      {
        label: "Crunchy & sweet",
        sub: "Biscuit crunch chahiye",
        rec: {
          slug: "biscoff",
          v: 0,
          say: "Crunch + drama chahiye toh <b>Biscoff Pinata ₹130</b> — crack karo, maza niklega. Treat ka matlab yahi hai.",
        },
      },
      {
        label: "Surprise me!",
        sub: "Kuch naya try karna hai",
        rec: {
          slug: "kunafa-pinata",
          v: 0,
          say: "Surprise pasand hai? <b>Kunafa Pinata ₹150</b> — pistachio paste, vermicelli crunch, crack-open theatre.",
        },
      },
      {
        label: "Coffee / chai-time",
        sub: "Cookie break",
        rec: {
          slug: "coffee-berry-gud",
          v: 0,
          say: "<b>Coffee Berry Gud Cookies ₹170</b> — no added refined sugar, ghee se bane. Chai ke saath perfect.",
        },
      },
    ],
  },
  darkPick: {
    say: "Dark lover! <b>Bar ya pinata?</b>",
    opts: [
      {
        label: "Mango Dark Bar · ₹180",
        sub: "Signature dark",
        rec: {
          slug: "mango",
          v: 0,
          say: "<b>Mango Bar (dark chocolate) ₹180</b> — fruity start, slow dark-cocoa finish. Signature hai.",
        },
      },
      {
        label: "Coffee Espresso Bar · ₹180",
        sub: "Roasted intensity",
        rec: {
          slug: "valentines-coffee",
          v: 0,
          say: "<b>Coffee Espresso Bar (dark) ₹180</b> — coffee-first logo ke liye seedha dil pe.",
        },
      },
      {
        label: "Cookie & Cream Pinata · ₹100",
        sub: "Dark + crack-open drama",
        rec: {
          slug: "cookie-pinata",
          v: 0,
          say: "<b>Cookie & Cream Pinata (dark) sirf ₹100</b> — sabse sasta, sabse zyada drama. Pack of 5 ₹450 (₹50 save).",
        },
      },
    ],
  },
  budgetAmt: {
    say: "Samajhdari! <b>Kitne tak chalega?</b>",
    opts: [
      {
        label: "Sirf ₹100",
        sub: "Ek solid treat",
        rec: {
          slug: "cookie-pinata",
          v: 0,
          say: "₹100 mein <b>Cookie & Cream Pinata (dark chocolate)</b> — poori dukaan ka sabse value treat.",
        },
      },
      {
        label: "₹130 – ₹150",
        sub: "Pinata ya cookies",
        rec: {
          slug: "choc-chip",
          v: 0,
          say: "<b>Chocochip Cookies ₹150</b> — ya ₹130 mein Biscoff / Strawberry Tiramisu pinata. Dono hi jeet hai.",
        },
      },
      {
        label: "Value pack chahiye",
        sub: "Zyada chocolate, kam price",
        rec: {
          slug: "strawberry-tiramisu",
          v: 1,
          say: "Value king: <b>Strawberry Tiramisu Pinata pack of 5 — ₹500</b>, singles (₹650) se ₹150 save, aur delivery bhi FREE!",
        },
      },
    ],
  },
};

export const GUIDE_MAPPING_NOTE = "Original design ids mapped onto the live DB catalogue.";

// ── AZESA Lab (concepts only — not purchasable, no prices) ───────────────────
export const LAB = [
  { id: "lab-nuts-bar", name: "Nuts Bar", cat: "bars" as const, color: "#7d9b4e", ink: "#fff8e8" },
  { id: "lab-strawberry-sunrise", name: "Strawberry Sunrise Bar", cat: "bars" as const, color: "#f7c8a0", ink: "#7e2a08" },
  { id: "lab-adventures-almond", name: "Adventures Almond Bar", cat: "bars" as const, color: "#e6c87a", ink: "#4a2c14" },
  { id: "lab-wizard-coffee", name: "Wizard Edition Coffee Bar", cat: "bars" as const, color: "#2e1a47", ink: "#f6c945" },
  { id: "lab-pistachio-dark-85", name: "Pistachio Dark Chocolate 85%", cat: "bars" as const, color: "#24351a", ink: "#dfe8c8" },
  { id: "lab-biscoff-dark-85", name: "Biscoff Dark Chocolate 85%", cat: "bars" as const, color: "#1e0f04", ink: "#f4a7b9" },
  { id: "lab-atta-jaggery-cookies", name: "Atta Jaggery Cookies", cat: "cookies" as const, color: "#c98a3d", ink: "#fff8e8" },
];

