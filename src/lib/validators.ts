import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1).max(99),
  /** Optional pack label, e.g. "Pack of 5". Price is resolved server-side. */
  pack: z.string().max(60).optional(),
});

export const checkoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(50),
  customer: z.object({
    name: z.string().trim().min(1).max(120),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{7,15}$/, "Invalid phone number"),
    email: z.string().trim().email().or(z.literal("")).optional(),
  }),
  address: z.object({
    address: z.string().trim().min(1).max(300),
    landmark: z.string().trim().max(200).optional(),
    city: z.string().trim().min(1).max(80),
    state: z.string().trim().min(1).max(80),
    pincode: z.string().trim().regex(/^\d{6}$/, "Invalid pincode (6 digits)"),
  }),
  payment: z.enum(["online", "upi_qr", "phonepe"]),
  /** Optional promo code (validated server-side; AZESA10 = 10% off). */
  promo: z.string().trim().max(24).optional(),
  /** Optional idempotency key (UUID) — retries with the same key replay one order. */
  idempotencyKey: z.string().uuid().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});

export const orderStatusSchema = z.object({
  status: z.enum(["pending", "paid", "packed", "dispatched", "fulfilled", "cancelled"]),
});

const packOptionSchema = z.object({
  label: z.string().trim().min(1).max(40),
  qty: z.number().int().min(1).max(99),
  price: z.number().int().min(0).max(1000000),
  mrp: z.number().int().min(0).max(1000000).nullable().optional(),
  badge: z.string().trim().max(24).nullable().optional(),
});

export const createProductSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1).max(160),
  type: z.string().min(1).max(40),
  price: z.number().int().min(0),
  mrp: z.number().int().min(0).nullable().optional(),
  accentColor: z.string().max(20).nullable().optional(),
  ingredient: z.string().max(500).nullable().optional(),
  tagline: z.string().max(200).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  occasion: z.string().max(1000).nullable().optional(),
  contents: z.array(z.string()).max(50).nullable().optional(),
  imageUrl: z.string().max(500).nullable().optional(),
  images: z.array(z.string().max(500)).max(20).nullable().optional(),
  availability: z.enum(["available", "out_of_stock", "coming_soon", "hidden"]).optional(),
  stock: z.number().int().min(0).max(1000000).optional(),
  // Card feature pack (admin-editable, toggleable)
  highlights: z.array(z.string().trim().min(1).max(80)).max(8).nullable().optional(),
  packs: z.array(packOptionSchema).max(6).nullable().optional(),
  promoText: z.string().trim().max(120).nullable().optional(),
  showHighlights: z.boolean().optional(),
  showPacks: z.boolean().optional(),
  showPromo: z.boolean().optional(),
  showDiscount: z.boolean().optional(),
});

export const updateProductSchema = createProductSchema.partial();
