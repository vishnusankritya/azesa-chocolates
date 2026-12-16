import type { CatalogProduct } from "@/lib/catalog";

export type ChatbotSettings = {
  enabled: boolean;
  botName: string;
  greeting: string;
  quickReplies: string[];
};

export type ChatRecommendation = {
  id: string;
  name: string;
  price: number;
  image?: string;
  tagline?: string;
  type: string;
};

export type ChatReply = {
  reply: string;
  products: ChatRecommendation[];
  intent: string;
};

export const DEFAULT_CHATBOT_SETTINGS: ChatbotSettings = {
  enabled: true,
  botName: "Azu",
  greeting: "Hi! I'm Azu — tell me what you're craving and I'll pick something",
  quickReplies: ["Best sellers", "Under ₹350", "Gift hampers", "Cookies"],
};

function toRecommendation(p: CatalogProduct): ChatRecommendation {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    ...(p.image ? { image: p.image } : {}),
    ...(p.tagline ? { tagline: p.tagline } : {}),
    type: p.type,
  };
}

/** Words that point at a product type. */
const TYPE_HINTS: { type: string; words: string[] }[] = [
  { type: "pinata", words: ["pinata", "piñata", "piniata"] },
  { type: "hamper", words: ["hamper", "hampers", "gift", "gifts", "box", "boxes", "rakhi", "festive", "corporate", "wedding", "birthday", "anniversary"] },
  { type: "cookie", words: ["cookie", "cookies", "biscuit", "biscuits", "cooky"] },
  { type: "chocolate", words: ["chocolate", "chocolates", "bar", "bars", "choco"] },
];

function availableProducts(products: CatalogProduct[]) {
  return products.filter((p) => (p.availability ?? "available") === "available");
}

function scoreProduct(p: CatalogProduct, message: string): number {
  const text = `${p.name} ${p.ingredient ?? ""} ${p.tagline ?? ""} ${p.description ?? ""} ${p.occasion ?? ""} ${(p.highlights ?? []).join(" ")}`.toLowerCase();
  let score = 0;
  const words = message.split(/\s+/).filter((w) => w.length >= 3);
  for (const w of words) {
    if (text.includes(w)) score += 4;
  }
  return score;
}

export function chatReply(
  message: string,
  products: CatalogProduct[],
  settings: ChatbotSettings
): ChatReply {
  const msg = message.toLowerCase().trim();
  const pool = availableProducts(products);
  const pick = (list: CatalogProduct[], n = 3) => list.slice(0, n).map(toRecommendation);

  if (!msg) {
    return {
      reply: "Ask me for anything — a flavour, a budget, or a gift hamper and I'll find it.",
      products: pick(pool),
      intent: "empty",
    };
  }

  // Greeting
  if (/^(hi|hello|hey|namaste|hola)\b/.test(msg)) {
    return {
      reply: `Hi! I'm ${settings.botName}. What are you in the mood for — chocolate, cookies, or a gift hamper?`,
      products: [],
      intent: "greeting",
    };
  }

  // Shipping / delivery question
  if (/(ship|deliver|delivery|how long|when will|track)/.test(msg)) {
    return {
      reply: "We ship free across India — orders are dispatched in 1–2 business days and usually arrive in 2–5 days. You'll get the tracking details on your phone.",
      products: [],
      intent: "shipping",
    };
  }

  // Payment question
  if (/(pay|payment|upi|qr|phonepe|online)/.test(msg)) {
    return {
      reply: "You can pay by UPI — scan the QR at checkout, or pay online through PhonePe. No cash on delivery.",
      products: [],
      intent: "payment",
    };
  }

  // Contact / human
  if (/(contact|call|phone|whatsapp|human|agent|support)/.test(msg)) {
    return {
      reply: "You can reach us on +91 81001 13604 — we usually reply within a couple of hours.",
      products: [],
      intent: "contact",
    };
  }

  // Budget: "under 350", "below ₹500", "budget", "cheap"
  const budgetMatch = msg.match(/(?:under|below|less than|within|budget of|upto|up to|max|around|≈|₹|rs\.?)\s*(\d{2,5})/);
  if (budgetMatch || /(cheap|affordable|budget)/.test(msg)) {
    const max = budgetMatch ? Number(budgetMatch[1]) : 350;
    const within = pool.filter((p) => p.price <= max).sort((a, b) => a.price - b.price);
    if (within.length) {
      return {
        reply: `Here's what fits under ₹${max} — great picks that don't break the budget.`,
        products: pick(within),
        intent: "budget",
      };
    }
    const cheapest = [...pool].sort((a, b) => a.price - b.price).slice(0, 3);
    return {
      reply: `Nothing under ₹${max} right now — the closest picks start at ₹${cheapest[0]?.price ?? "—"}.`,
      products: pick(cheapest),
      intent: "budget",
    };
  }

  // Type hints first — "suggest a gift hamper" must resolve to hampers, not bestsellers
  for (const hint of TYPE_HINTS) {
    if (hint.words.some((w) => msg.includes(w))) {
      const matching = pool.filter((p) => p.type === hint.type);
      if (matching.length) {
        const label =
          hint.type === "hamper" ? "gift hampers" : hint.type === "cookie" ? "cookies" : "chocolates";
        return {
          reply: `Here are our ${label} — ${settings.botName} approved.`,
          products: pick(matching),
          intent: hint.type,
        };
      }
    }
  }

  // Bestsellers / recommendations
  if (/(best|popular|bestseller|recommend|suggest|favourite|favorite|trending|top)/.test(msg)) {
    return {
      reply: "Our best sellers — these are the ones people keep coming back for.",
      products: pick(pool),
      intent: "bestsellers",
    };
  }

  // Flavour / keyword scoring fallback
  const scored = pool
    .map((p) => ({ p, s: scoreProduct(p, msg) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);

  if (scored.length) {
    return {
      reply: `Good choice — these match what you asked for.`,
      products: pick(scored.map((x) => x.p)),
      intent: "match",
    };
  }

  // Fallback
  return {
    reply: "I'm not sure about that one, but here are a few favourites you might like.",
    products: pick(pool),
    intent: "fallback",
  };
}