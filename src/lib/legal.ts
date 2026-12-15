// Single source of truth for legal/policy pages.
// ⚠️ Fill `email` and `fssai` once available — the pages render those rows only
// when set, so nothing fake is ever shown to customers or payment reviewers.
export const LEGAL = {
  brand: "Azesa Chocolates",
  entityLabel: "Azesa Chocolates (proprietorship)",
  address: "Katihar, Bihar, India",
  phone: "+91 81001 13604",
  phoneHref: "tel:+918100113604",
  email: "", // e.g. care@azesa.in — add when the mailbox exists
  fssai: "", // FSSAI licence number — add once issued
  upiId: "8100113604@ybl",
  effective: "22 August 2026",
  shipDaysShort: "2–5 business days",
  shipDaysRemote: "4–7 business days",
  dispatchDays: "1–2 business days",
  returnWindowHours: 48,
  refundDays: "5–7 business days",
} as const;

export const POLICY_LINKS = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund", label: "Refund & Cancellation" },
  { href: "/shipping", label: "Shipping & Delivery" },
] as const;