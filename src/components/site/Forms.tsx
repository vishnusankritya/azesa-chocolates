"use client";

import { useState, type FormEvent } from "react";
import { SITE, waLink } from "@/lib/site";
import { useSiteUI } from "@/context/SiteUI";

function SummaryBox({ text, filename }: { text: string; filename: string }) {
  const ui = useSiteUI();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      ui.toast("Copied — AZESA ko bhej do.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      ui.toast("Copy nahi hua — text select karke copy karo.");
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="summary-box">{text}</div>
      <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
        <a className="btn btn-red" style={{ flex: 1 }} href={waLink(text)} target="_blank" rel="noopener">
          Send on WhatsApp
        </a>
        <button type="button" className="btn btn-dark" style={{ flex: 1 }} onClick={copy}>
          {copied ? "Copied ✓" : "Copy"}
        </button>
        <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={download}>
          Download
        </button>
      </div>
    </>
  );
}

const val = (form: FormData, k: string) => String(form.get(k) ?? "").trim();

export function GiftForm() {
  const [text, setText] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setText(
      [
        "AZESA GIFTING ENQUIRY",
        "Taste The Infinity",
        "------------------------------",
        `Name: ${val(f, "name")}`,
        `Phone: ${val(f, "phone")}`,
        `Email: ${val(f, "email") || "—"}`,
        `Occasion: ${val(f, "occasion")}`,
        `Quantity: ${val(f, "qty")}`,
        `Budget: ${val(f, "budget")}`,
        `Delivery date: ${val(f, "date") || "Flexible"}`,
        `City: ${val(f, "city") || "—"}`,
        `Customisation: ${val(f, "notes") || "—"}`,
      ].join("\n")
    );
  };

  return (
    <form onSubmit={submit}>
      <div className="row">
        <label>
          Your name
          <input name="name" required autoComplete="name" placeholder="Your name" />
        </label>
        <label>
          Phone / WhatsApp
          <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" />
        </label>
      </div>
      <div className="row">
        <label>
          Email
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>
          Occasion
          <select name="occasion">
            <option>Corporate gifting</option>
            <option>Wedding favours</option>
            <option>Festive hamper</option>
            <option>Birthday</option>
            <option>Personalised box</option>
            <option>Bulk gifting</option>
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Quantity
          <select name="qty">
            <option>1–10</option>
            <option>11–50</option>
            <option>51–200</option>
            <option>200+</option>
          </select>
        </label>
        <label>
          Budget range
          <select name="budget">
            <option>Under ₹500 / box</option>
            <option>₹500–₹1,000 / box</option>
            <option>₹1,000–₹2,500 / box</option>
            <option>₹2,500+ / box</option>
          </select>
        </label>
      </div>
      <div className="row">
        <label>
          Preferred delivery date
          <input name="date" type="date" />
        </label>
        <label>
          Delivery city
          <input name="city" placeholder="City" />
        </label>
      </div>
      <label>
        Customisation requirements
        <textarea
          name="notes"
          rows={3}
          placeholder="Logo sleeve, message cards, flavours to include/avoid…"
        />
      </label>
      <button className="btn btn-red" type="submit" style={{ width: "100%" }}>
        Prepare gifting enquiry
      </button>
      {text && <SummaryBox text={text} filename="azesa-gifting-enquiry.txt" />}
    </form>
  );
}

export function B2bForm() {
  const ui = useSiteUI();
  const [text, setText] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = [
      "AZESA B2B GIFTING ENQUIRY",
      "Taste The Infinity",
      "------------------------------",
      `Business: ${val(f, "business")}`,
      `Name: ${val(f, "person")}`,
      `Phone: ${val(f, "phone")}`,
      `City: ${val(f, "city") || "—"}`,
      `Occasion: ${val(f, "occasion")}`,
      `Approx quantity: ${val(f, "qty") || "—"}`,
      `Budget per box: ${val(f, "budget") || "—"}`,
      `Need by: ${val(f, "date") || "Flexible"}`,
      `Message: ${val(f, "message") || "—"}`,
    ].join("\n");
    setText(t);
    ui.toast("Enquiry ready — WhatsApp khul raha hai, bas Send dabao.");
    window.open(waLink(t), "_blank", "noopener");
  };

  return (
    <form onSubmit={submit}>
      <div className="row">
        <label>
          Business name
          <input name="business" required autoComplete="organization" placeholder="Your business / brand" />
        </label>
        <label>
          Your name
          <input name="person" required autoComplete="name" placeholder="Your name" />
        </label>
      </div>
      <div className="row">
        <label>
          Phone / WhatsApp
          <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" />
        </label>
        <label>
          City
          <input name="city" autoComplete="address-level2" placeholder="Delivery city" />
        </label>
      </div>
      <div className="row">
        <label>
          Occasion
          <select name="occasion">
            <option>Diwali / festive</option>
            <option>Car delivery</option>
            <option>Wedding</option>
            <option>Event / launch</option>
            <option>Employee gifting</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Approx quantity
          <input name="qty" type="number" min={1} inputMode="numeric" placeholder="e.g. 200" />
        </label>
      </div>
      <div className="row">
        <label>
          Budget per box (optional)
          <input name="budget" placeholder="e.g. ₹750 per box" />
        </label>
        <label>
          Need-by date
          <input name="date" type="date" />
        </label>
      </div>
      <label>
        Message
        <textarea
          name="message"
          rows={3}
          placeholder="Flavours, customisation, delivery details — jo bhi zaroori ho…"
        />
      </label>
      <button className="btn btn-red" type="submit" style={{ width: "100%" }}>
        WhatsApp par enquiry bhejo
      </button>
      {text && <SummaryBox text={text} filename="azesa-b2b-enquiry.txt" />}
    </form>
  );
}

export function ContactForm() {
  const ui = useSiteUI();
  const [text, setText] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setText(
      [
        `AZESA — ${val(f, "topic")}`,
        "------------------------------",
        `Name: ${val(f, "name")}`,
        `Phone: ${val(f, "phone")}`,
        "",
        `Message: ${val(f, "message")}`,
      ].join("\n")
    );
    ui.toast("Message ready — WhatsApp, copy ya download.");
  };

  return (
    <form onSubmit={submit}>
      <div className="row">
        <label>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Phone / WhatsApp
          <input name="phone" required inputMode="tel" autoComplete="tel" />
        </label>
      </div>
      <label>
        Topic
        <select name="topic">
          <option>Order enquiry</option>
          <option>Gifting / bulk</option>
          <option>Order help / tracking</option>
          <option>Feedback</option>
          <option>Something else</option>
        </select>
      </label>
      <label>
        Message
        <textarea name="message" rows={4} required placeholder="Kya kehna hai?" />
      </label>
      <button className="btn btn-red" type="submit" style={{ width: "100%" }}>
        Prepare message
      </button>
      {text && <SummaryBox text={text} filename="azesa-message.txt" />}
    </form>
  );
}

export function GuideOpenLink({ label = "AZESAMAN, suggest karo" }: { label?: string }) {
  const ui = useSiteUI();
  return (
    <button className="btn btn-red" type="button" onClick={ui.openGuide}>
      {label}
    </button>
  );
}

export const SITE_PHONE = SITE.whatsappDisplay;
