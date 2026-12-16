import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { PackOption } from "@/lib/catalog";

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: text("type").notNull(), // chocolate | cookie | hamper
  price: integer("price").notNull(), // in INR
  mrp: integer("mrp"),
  accentColor: text("accent_color"),
  ingredient: text("ingredient"),
  tagline: text("tagline"),
  description: text("description"),
  occasion: text("occasion"),
  contents: jsonb("contents").$type<string[]>(),
  imageUrl: text("image_url"),
  images: jsonb("images").$type<string[]>(),
  availability: text("availability").notNull().default("available"), // available | out_of_stock | coming_soon | hidden
  stock: integer("stock").notNull().default(0),
  // ── Card feature pack (admin-editable + toggleable) ──────────────────────
  highlights: jsonb("highlights").$type<string[]>(),
  packs: jsonb("packs").$type<PackOption[]>(),
  promoText: text("promo_text"),
  showHighlights: boolean("show_highlights").notNull().default(false),
  showPacks: boolean("show_packs").notNull().default(false),
  showPromo: boolean("show_promo").notNull().default(false),
  showDiscount: boolean("show_discount").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  sort: integer("sort").notNull().default(0),
});

export const productCategories = pgTable(
  "product_categories",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })]
);

export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  phone: text("phone"),
  email: text("email"),
  isRoleAdmin: boolean("is_role_admin").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const addresses = pgTable("addresses", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  line1: text("line1").notNull(),
  landmark: text("landmark"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  guestPhone: text("guest_phone"),
  status: text("status").notNull().default("pending"), // pending | paid | fulfilled | cancelled
  paymentMethod: text("payment_method").notNull(),
  paymentId: text("payment_id"),
  amount: integer("amount").notNull(),
  shippingAddressId: uuid("shipping_address_id").references(() => addresses.id, {
    onDelete: "set null",
  }),
  /** Idempotency key from the checkout client — one order per key. */
  clientRef: text("client_ref").unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  unitPrice: integer("unit_price").notNull(),
  qty: integer("qty").notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  razorpayOrderId: text("razorpay_order_id").unique(),
  razorpayPaymentId: text("razorpay_payment_id"),
  status: text("status").notNull(),
  amount: integer("amount").notNull(),
  raw: jsonb("raw"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});


// ── Chatbot settings (single row, id = 'default') ───────────────────────────
// Admin-editable configuration for the floating Azesa mascot/chat widget.
export const chatbotSettings = pgTable("chatbot_settings", {
  id: text("id").primaryKey().default("default"),
  enabled: boolean("enabled").notNull().default(true),
  botName: text("bot_name").notNull().default("Azu"),
  greeting: text("greeting")
    .notNull()
    .default("Hi! I'm Azu — tell me what you're craving and I'll pick something"),
  quickReplies: jsonb("quick_replies").$type<string[]>(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ── Shared rate-limit buckets (fixed window, one row per key) ───────────────
// Backs the in-memory limiter so brute-force limits hold across serverless
// instances (each Vercel instance has its own memory).
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});
