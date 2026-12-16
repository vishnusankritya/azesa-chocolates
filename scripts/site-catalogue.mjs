// Copies the new storefront's product copy into the DB, and inserts the
// bundles + hamper add-ons as real products so the existing checkout API can
// price and sell them. Safe to re-run (upsert on slug).
//
// Usage:  node scripts/site-catalogue.mjs            (uses DATABASE_URL from env)
//         DATABASE_URL=... node scripts/site-catalogue.mjs
import pg from "pg";

const NEON = process.env.DATABASE_URL;
if (!NEON) {
  console.error("Set DATABASE_URL first");
  process.exit(1);
}

/** static-site product id -> our DB slug */
const SLUG = {
  "mango-bar": "mango",
  "cookie-cream-bar": "cookie-cream",
  "cranberry-bar": "cranberry",
  "thandai-bar": "thandai",
  "coffee-espresso-bar": "valentines-coffee",
  "strawberry-bar": "strawberry-sunrise",
  "biscoff-bar": "biscoff-bar",
  "cookie-cream-pinata": "cookie-pinata",
  "biscoff-pinata": "biscoff",
  "kunafa-pinata": "kunafa-pinata",
  "strawberry-tiramisu-pinata": "strawberry-tiramisu",
  "chocochip-cookies": "choc-chip",
  "love-cookies": "love-cookies",
  "coffee-berry-gud-cookies": "coffee-berry-gud",
  "makhana-cookies": "makhana-cookies",
};

const COPY = [
  {
    slug: "mango",
    desc: "Real Alphonso mango meets dark chocolate in AZESA's signature bar, made in small batches — fruity first, then that slow cocoa finish.",
    notes: ["Dark chocolate", "Real Alphonso mango", "Small batches", "Weight to be confirmed"],
    color: "#f2a81d",
  },
  {
    slug: "cookie-cream",
    desc: "Cookie & cream character in a dark chocolate bar — comfort flavour, AZESA style.",
    notes: ["Dark chocolate", "Cookie & cream flavour", "Weight to be confirmed"],
    color: "#e8dcc3",
  },
  {
    slug: "cranberry",
    desc: "Tart cranberry energy in a handcrafted dark chocolate bar.",
    notes: ["Dark chocolate", "Cranberry flavour", "Weight to be confirmed"],
    color: "#a4133c",
  },
  {
    slug: "thandai",
    desc: "Thandai's festive Indian soul in a white chocolate bar — nostalgic, playful, unmistakably AZESA.",
    notes: ["White chocolate", "Thandai flavour", "Weight to be confirmed"],
    color: "#dfe8c8",
  },
  {
    slug: "valentines-coffee",
    desc: "For the coffee-first crowd: espresso character in a handcrafted dark chocolate bar.",
    notes: ["Dark chocolate", "Coffee espresso flavour", "Weight to be confirmed"],
    color: "#3d2013",
  },
  {
    slug: "strawberry-sunrise",
    desc: "Strawberry-pink joy in a milk chocolate bar. Bright, playful, impossible to gift without smiling.",
    notes: ["Milk chocolate", "Strawberry flavour", "Weight to be confirmed"],
    color: "#f4a7b9",
  },
  {
    slug: "biscoff-bar",
    desc: "Caramelised Biscoff soul in a milk chocolate bar. Crunchy, warm, instantly familiar.",
    notes: ["Milk chocolate", "Biscoff flavour", "Weight to be confirmed"],
    color: "#c8102e",
  },
  {
    slug: "cookie-pinata",
    desc: "A dark chocolate pinata you crack open — cookie & cream joy with full pinata theatre. It's not just chocolate, it's a whole experience.",
    notes: ["Dark chocolate", "Crack-open experience", "Pack of 5 saves ₹50"],
    color: "#f6c945",
  },
  {
    slug: "biscoff",
    desc: "AZESA's Biscoff obsession as a crack-open milk chocolate pinata, in the signature red box. Break it, share it, fight for the last piece.",
    notes: ["Milk chocolate", "Crack-open experience", "Pack of 4 saves ₹20"],
    color: "#c8102e",
  },
  {
    slug: "kunafa-pinata",
    desc: "Real kataifi and pistachio in milk compound chocolate — the kunafa craze reimagined as a crack-open AZESA pinata.",
    notes: ["Milk compound chocolate", "Real kataifi & pistachio", "Vermicelli crunch", "Pack of 3 saves ₹50"],
    color: "#7d9b4e",
  },
  {
    slug: "strawberry-tiramisu",
    desc: "Strawberry tiramisu in crack-open pinata form — the celebration piece, and the pack of 5 is the value star.",
    notes: ["Milk chocolate", "Crack-open experience", "Pack of 5 saves ₹150"],
    color: "#e75480",
  },
  {
    slug: "choc-chip",
    desc: "AZESA Chocochip Cookies — a little crunch of joy for chai time, coffee breaks and random cravings.",
    notes: ["Chocochip cookies", "Quantity / weight to be confirmed"],
    color: "#8a5a2b",
  },
  {
    slug: "love-cookies",
    desc: "AZESA's Love Cookies, made with ghee, in a giftable jar of 6 pieces — full dil, every bite.",
    notes: ["Made with ghee", "Jar of 6 pieces", "Giftable"],
    color: "#e75480",
  },
  {
    slug: "coffee-berry-gud",
    desc: "Coffee Berry Gud Cookies with no added refined sugar, made with ghee — honest sweetness, AZESA heart.",
    notes: ["No added refined sugar", "Made with ghee", "Quantity / weight to be confirmed"],
    color: "#5d3a12",
  },
  {
    slug: "makhana-cookies",
    desc: "Makhana Cookies made with makhana, atta, gud and ghee — gentle, crunchy, homely.",
    notes: ["Made with makhana, atta, gud, ghee", "Quantity / weight to be confirmed"],
    color: "#efe0c6",
  },
];

const BUNDLES = [
  {
    slug: "six-bar-panorama",
    name: "Six-Bar Panorama Gift Set",
    price: 1080,
    color: "#33200f",
    ingredient: "Pick any 6 flavours",
    desc: "Six flavours, three chocolate styles, one box. Defaults: Mango, Cranberry, Coffee Espresso, Biscoff, Strawberry, Thandai — Cookie & Cream is the swap-in.",
    notes: ["6 bars × ₹180", "Pick any 6 of 7 flavours", "Exact sum of components"],
  },
  {
    slug: "pinata-party",
    name: "Pinata Party Selection",
    price: 1850,
    color: "#7e0818",
    ingredient: "17 pieces · Save ₹270",
    desc: "All four pinata flavours in their party packs — Cookie & Cream 5-pack, Biscoff 4-pack, Kunafa 3-pack, Strawberry Tiramisu 5-pack. Birthday, office treat, ya bas aise hi.",
    notes: ["All 4 pinata packs", "17 pieces", "Pack savings ₹270"],
  },
  {
    slug: "cookie-set",
    name: "The Cookie Set",
    price: 660,
    color: "#8a5a2b",
    ingredient: "All 4 cookie varieties",
    desc: "One of each: Chocochip, Love Cookies made with ghee, Coffee Berry Gud with no added refined sugar, and Makhana with makhana, atta, gud, ghee. Chai-time, sorted.",
    notes: ["4 cookie varieties", "Quantities TBC where marked"],
  },
  {
    slug: "chhota-tohfa-hamper",
    name: "Chhota Tohfa Hamper",
    price: 500,
    color: "#f4a7b9",
    ingredient: "Bar + pinata + cookies · 3 experiences",
    desc: "Biscoff bar, Kunafa pinata and Coffee Berry Gud cookies — a bar, a smash-and-share pinata and a ghee cookie in one small box.",
    notes: ["Biscoff bar + Kunafa pinata + Coffee Berry Gud cookies", "Hamper · ₹500", "Delivery FREE at ₹500"],
  },
  {
    slug: "mehfil-hamper",
    name: "Mehfil Hamper",
    price: 990,
    color: "#49632c",
    ingredient: "3 bars + pinata 5-pack · Family evening",
    desc: "Mango, Biscoff and Thandai bars plus the Cookie & Cream pinata 5-pack. Bars to slice, pinatas to crack — built for a family evening.",
    notes: ["3 bars + pinata 5-pack", "Pack savings inside: ₹50"],
  },
  {
    slug: "shaandaar-hamper",
    name: "Shaandaar Hamper",
    price: 1500,
    color: "#c9a24b",
    ingredient: "4 bars + pinata 5-pack + cookies + bonus pinata",
    desc: "Mango, Cranberry, Coffee Espresso and Biscoff bars, Strawberry Tiramisu pinata 5-pack, Makhana cookies and a bonus Cookie & Cream pinata. The full AZESA story in one hamper.",
    notes: ["4 bars + pinata 5-pack + cookies", "Pack savings inside: ₹150"],
  },
];

const ADDONS = [
  { slug: "addon-keychain", name: "Keychain Add-on", price: 100, color: "#f6c945", desc: "Hamper ke saath ek chhota sa keepsake — chocolate khatm, yaad baaki." },
  { slug: "addon-crochet-rose", name: "Crochet Rose Add-on", price: 200, color: "#f4a7b9", desc: "Haath ka bana crochet rose — murjhata nahi, dil mein rehta hai." },
  { slug: "addon-custom-photo", name: "Custom Photo Add-on", price: 70, color: "#dfe8c8", desc: "Tumhari photo, hamper ke saath — gift ko personal bana do. Photo WhatsApp par bhejni hai." },
  { slug: "box-cardboard", name: "Cardboard Hamper Box", price: 70, color: "#f3e3c2", desc: "Simple, sweet, ready to gift — mithaas par focus, box par nahi." },
  { slug: "box-wooden", name: "Wooden Aesthetic Hamper Box", price: 400, color: "#e8d5ba", desc: "Aesthetic wooden box — hamper ko premium gift wali feel." },
];

const client = new pg.Client({ connectionString: NEON, ssl: NEON.includes("neon.tech") ? { rejectUnauthorized: false } : undefined });
await client.connect();

let n = 0;
for (const c of COPY) {
  const r = await client.query(
    `update products
        set description = $2, highlights = $3::jsonb, accent_color = $4, updated_at = now()
      where slug = $1`,
    [c.slug, c.desc, JSON.stringify(c.notes), c.color]
  );
  n += r.rowCount;
  if (!r.rowCount) console.log("  (missed)", c.slug);
}
console.log("copy updated rows:", n);

for (const b of BUNDLES) {
  await client.query(
    `insert into products (slug, name, type, price, accent_color, ingredient, description, highlights, availability, stock)
     values ($1,$2,'bundle',$3,$4,$5,$6,$7::jsonb,'available',100)
     on conflict (slug) do update set
       name = excluded.name, type = excluded.type, price = excluded.price,
       accent_color = excluded.accent_color, ingredient = excluded.ingredient,
       description = excluded.description, highlights = excluded.highlights,
       availability = 'available', updated_at = now()`,
    [b.slug, b.name, b.price, b.color, b.ingredient, b.desc, JSON.stringify(b.notes)]
  );
}
console.log("bundles upserted:", BUNDLES.length);

for (const a of ADDONS) {
  await client.query(
    `insert into products (slug, name, type, price, accent_color, description, availability, stock)
     values ($1,$2,'addon',$3,$4,$5,'available',999)
     on conflict (slug) do update set
       name = excluded.name, type = 'addon', price = excluded.price,
       accent_color = excluded.accent_color, description = excluded.description,
       availability = 'available', updated_at = now()`,
    [a.slug, a.name, a.price, a.color, a.desc]
  );
}
console.log("addons upserted:", ADDONS.length);

const check = await client.query(
  `select type, count(*)::int as c from products where availability <> 'hidden' group by type order by type`
);
console.log("visible by type:", check.rows.map((r) => `${r.type}=${r.c}`).join(", "));
await client.end();
