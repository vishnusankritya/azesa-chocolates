// Single source of truth for legal/policy pages.
// ⚠️ Fill `email` and `fssai` once available — the pages render those rows only
// when set, so nothing fake is ever shown to customers or payment reviewers.
export const LEGAL = {
  brand: "Azesa Chocolates",
  entityLabel: "Azesa Chocolates (proprietorship)",
  address: "39-0120, Gami Tola, Katihar, Bihar 854105",
  phone: "+91 82105 57306",
  phoneHref: "tel:+918210557306",
  email: "", // e.g. care@azesa.in — add when the mailbox exists
  fssai: "20424351000389", // FSSAI licence number
  hours: "10am–10pm, every day",
  upiId: "8100113604@ybl",
  effective: "16 December 2026",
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