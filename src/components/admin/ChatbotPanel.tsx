"use client";

import { useCallback, useEffect, useState } from "react";

type Settings = {
  enabled: boolean;
  botName: string;
  greeting: string;
  quickReplies: string[];
};

const inputCls =
  "w-full rounded-xl border-2 border-brand-dark/20 bg-white px-3 py-2 text-sm text-brand-dark focus:border-brand-dark focus:outline-none";
const labelCls = "mb-1 block font-heading text-[11px] font-black uppercase tracking-wide text-brand-dark/60";

export default function ChatbotPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [quick, setQuick] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/chatbot", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load chatbot settings");
      const data = (await res.json()) as Settings;
      setSettings(data);
      setQuick((data.quickReplies ?? []).join(", "));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load chatbot settings");
    }
  }, []);

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  const save = async () => {
    if (!settings) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const quickReplies = quick
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);
      const res = await fetch("/api/admin/chatbot", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, quickReplies }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed");
      setSettings(data);
      setQuick((data.quickReplies ?? []).join(", "));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  if (!settings) {
    return <p className="text-brand-dark/55">Loading chatbot settings…</p>;
  }

  return (
    <div className="rounded-2xl border-2 border-brand-dark bg-[#fbf7ee] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-black text-brand-dark">Chatbot</h2>
          <p className="mt-1 text-sm text-brand-dark/55">
            The floating mascot on the storefront — toggles, name, greeting and quick replies.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          onClick={() => setSettings((s) => (s ? { ...s, enabled: !s.enabled } : s))}
          className={`flex cursor-pointer items-center gap-3 rounded-full border-2 px-4 py-2 font-heading text-xs font-black uppercase tracking-wide transition-colors ${
            settings.enabled
              ? "border-brand-dark bg-brand-dark text-brand-cream"
              : "border-brand-dark/30 bg-white text-brand-dark/60 hover:border-brand-dark"
          }`}
        >
          {settings.enabled ? "Enabled" : "Disabled"}
          <span
            aria-hidden
            className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${
              settings.enabled ? "bg-brand-cream/40" : "bg-brand-dark/20"
            }`}
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full transition-all ${
                settings.enabled ? "left-4 bg-brand-cream" : "left-0.5 bg-white"
              }`}
            />
          </span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Bot name</label>
          <input
            className={inputCls}
            value={settings.botName}
            onChange={(e) => setSettings((s) => (s ? { ...s, botName: e.target.value } : s))}
            placeholder="Azu"
          />
        </div>
        <div>
          <label className={labelCls}>Quick replies (comma-separated)</label>
          <input
            className={inputCls}
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            placeholder="Best sellers, Under ₹350, Gift hampers"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Greeting message</label>
          <input
            className={inputCls}
            value={settings.greeting}
            onChange={(e) => setSettings((s) => (s ? { ...s, greeting: e.target.value } : s))}
            placeholder="Hi! I'm Azu — tell me what you're craving…"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="cursor-pointer rounded-full border-2 border-brand-dark bg-brand-dark px-5 py-2 font-heading text-sm font-black uppercase tracking-wide text-brand-cream shadow-[3px_3px_0_0_#1c1109] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save chatbot"}
        </button>
        {saved && (
          <span className="font-heading text-xs font-black uppercase tracking-wide text-[#128C4B]">Saved ✓</span>
        )}
      </div>
    </div>
  );
}