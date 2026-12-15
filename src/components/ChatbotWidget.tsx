"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

type Recommendation = {
  id: string;
  name: string;
  price: number;
  image?: string;
  tagline?: string;
  type: string;
};

type Msg = {
  role: "bot" | "user";
  text: string;
  products?: Recommendation[];
};

type Mood = "idle" | "thinking" | "happy" | "sad";

type Settings = {
  enabled: boolean;
  botName: string;
  greeting: string;
  quickReplies: string[];
};

const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  botName: "Azu",
  greeting: "Hi! I'm Azu — tell me what you're craving and I'll pick something",
  quickReplies: ["Best sellers", "Under ₹350", "Gift hampers", "Cookies"],
};

/** Animated chocolate-drop mascot whose expression follows `mood`. */
function Mascot({ mood, size = 56 }: { mood: Mood; size?: number }) {
  const eyeY = mood === "sad" ? 26.5 : 25;
  const smile =
    mood === "happy"
      ? "M22 33c2.5 3.4 5.3 5 6 5s3.5-1.6 6-5"
      : mood === "sad"
        ? "M22 36c2.5-3 5.3-4.4 6-4.4s3.5 1.4 6 4.4"
        : mood === "thinking"
          ? "M23 34c2 1.4 3.5 1.8 5 1.8s3-.4 5-1.8"
          : "M22 33c2.5 2.6 5.3 3.8 6 3.8s3.5-1.2 6-3.8";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      className={`ao-mascot ao-mascot--${mood}`}
      aria-hidden
    >
      {/* soft halo */}
      <circle cx="28" cy="28" r="26" fill="#fffaf0" stroke="#1c1109" strokeWidth="2.5" />
      {/* chocolate drop body */}
      <path
        d="M28 8c3.6 6.3 11.6 12.8 11.6 21.2C39.6 38 34.4 44 28 44s-11.6-6-11.6-14.8C16.4 20.8 24.4 14.3 28 8Z"
        fill="#7b4a25"
        stroke="#1c1109"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* highlight */}
      <path d="M23 20.5c-2.6 3.2-4 6.6-4 10" stroke="#c98b52" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* eyes */}
      {mood === "happy" ? (
        <>
          <path d="M21 25.6c1 1.5 2.2 2.2 3 2.2s2-.7 3-2.2" stroke="#fffaf0" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M29 25.6c1 1.5 2.2 2.2 3 2.2s2-.7 3-2.2" stroke="#fffaf0" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="24" cy={eyeY} r="2.4" fill="#fffaf0" />
          <circle cx="32" cy={eyeY} r="2.4" fill="#fffaf0" />
          {mood === "thinking" && <circle cx="24.8" cy={eyeY + 0.9} r="1" fill="#1c1109" />}
          {mood === "thinking" && <circle cx="32.8" cy={eyeY + 0.9} r="1" fill="#1c1109" />}
        </>
      )}
      {/* mouth */}
      <path d={smile} stroke="#fffaf0" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* cheeks */}
      <circle cx="19.5" cy="30.5" r="2" fill="#f47920" opacity="0.55" />
      <circle cx="36.5" cy="30.5" r="2" fill="#f47920" opacity="0.55" />
    </svg>
  );
}

export default function ChatbotWidget() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const moodTimer = useRef<number | null>(null);

  // Load config once.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/chatbot", { cache: "no-store" });
        if (res.ok) setSettings({ ...DEFAULT_SETTINGS, ...(await res.json()) });
      } catch {
        /* keep defaults */
      }
      setReady(true);
    })();
  }, []);

  // Seed the greeting when settings arrive (and on open).
  useEffect(() => {
    setMessages((prev) => (prev.length ? prev : [{ role: "bot", text: settings.greeting }]));
  }, [settings.greeting]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const flashMood = useCallback((m: Mood, ms: number) => {
    setMood(m);
    if (moodTimer.current) window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood("idle"), ms);
  }, []);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || sending) return;

      setMessages((prev) => [...prev, { role: "user", text: message }]);
      setInput("");
      setSending(true);
      setMood("thinking");

      try {
        const res = await fetch("/api/chatbot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Something went wrong");

        setMessages((prev) => [
          ...prev,
          { role: "bot", text: data.reply, products: data.products },
        ]);
        flashMood("happy", 1600);
      } catch (e) {
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: e instanceof Error ? e.message : "Couldn't reach the kitchen — try again." },
        ]);
        flashMood("sad", 2200);
      } finally {
        setSending(false);
      }
    },
    [sending, flashMood]
  );

  // Hide on admin pages
  if (pathname?.startsWith("/admin")) return null;
  if (!ready || !settings.enabled) return null;

  return (
    <>
      {/* Floating mascot button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Chat with ${settings.botName}`}
          className="fixed bottom-5 right-5 z-[90] flex cursor-pointer items-center gap-2"
        >
          <Mascot mood={mood} size={60} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-5 right-5 z-[95] flex w-[min(92vw,360px)] max-h-[70vh] flex-col overflow-hidden rounded-3xl border-2 border-brand-dark bg-brand-cream shadow-[6px_6px_0_0_#1c1109]"
          role="dialog"
          aria-label={`${settings.botName} chat`}
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b-2 border-brand-dark/10 bg-white px-4 py-3">
            <Mascot mood={mood} size={40} />
            <div className="min-w-0 flex-1">
              <p className="font-heading text-sm font-black leading-none text-brand-dark">{settings.botName}</p>
              <p className="mt-1 text-[11px] font-semibold text-brand-dark/50">
                {sending ? "thinking…" : mood === "happy" ? "happy to help!" : "Azesa chocolate helper"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="cursor-pointer rounded-full border-2 border-brand-dark px-2 text-lg leading-none text-brand-dark transition-colors hover:bg-brand-dark hover:text-brand-cream"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className="max-w-[85%] space-y-2">
                  <div
                    className={
                      m.role === "user"
                        ? "rounded-2xl rounded-br-md border-2 border-brand-dark bg-brand-dark px-3.5 py-2 text-sm text-brand-cream"
                        : "rounded-2xl rounded-bl-md border-2 border-brand-dark/15 bg-white px-3.5 py-2 text-sm text-brand-dark"
                    }
                  >
                    {m.text}
                  </div>

                  {m.products && m.products.length > 0 && (
                    <div className="space-y-2">
                      {m.products.map((p) => (
                        <Link
                          key={p.id}
                          href={`/shop/${p.id}`}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-brand-dark/15 bg-white p-2 transition-colors hover:border-brand-dark"
                          onClick={() => setOpen(false)}
                        >
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-cream">
                            {p.image && (
                              <Image
                                src={p.image}
                                alt={p.name}
                                width={48}
                                height={48}
                                className="h-full w-full object-contain p-1"
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-heading text-xs font-black text-brand-dark">
                              {p.name}
                            </span>
                            <span className="block text-[11px] font-semibold text-brand-dark/55">
                              ₹{p.price} · {p.type}
                            </span>
                          </span>
                          <span className="font-heading text-[11px] font-black uppercase text-brand-orange">View</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-sm text-brand-dark/50">
                <span className="ao-dots" aria-hidden>
                  <span />
                  <span />
                  <span />
                </span>
                {settings.botName} is thinking…
              </div>
            )}
          </div>

          {/* Quick replies */}
          {settings.quickReplies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t-2 border-brand-dark/10 px-4 py-2.5">
              {settings.quickReplies.slice(0, 5).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  disabled={sending}
                  className="cursor-pointer rounded-full border-2 border-brand-dark/25 bg-white px-2.5 py-1 font-heading text-[11px] font-black uppercase tracking-wide text-brand-dark transition-colors hover:border-brand-dark disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t-2 border-brand-dark/10 bg-white px-3 py-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a chocolate, hamper…"
              className="min-w-0 flex-1 rounded-full border-2 border-brand-dark/20 bg-brand-cream px-3.5 py-2 text-sm text-brand-dark outline-none focus:border-brand-dark"
              aria-label="Message"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="cursor-pointer rounded-full border-2 border-brand-dark bg-brand-dark px-4 py-2 font-heading text-xs font-black uppercase tracking-wide text-brand-cream transition-opacity disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}