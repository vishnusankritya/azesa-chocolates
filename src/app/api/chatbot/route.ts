import { NextResponse } from "next/server";
import { getProducts } from "@/server/catalog";
import { getChatbotSettings } from "@/server/chatbot";
import { chatReply } from "@/lib/chatbot";
import { isSameOrigin, clientIp } from "@/lib/security";
import { rateLimitShared } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public chatbot config for the floating widget. */
export async function GET() {
  const settings = await getChatbotSettings();
  return NextResponse.json({
    enabled: settings.enabled,
    botName: settings.botName,
    greeting: settings.greeting,
    quickReplies: settings.quickReplies,
  });
}

/** Chat turn: takes { message } and returns a reply plus product suggestions. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  if (!(await rateLimitShared(`chat:${clientIp(req)}`, 30, 60_000))) {
    return NextResponse.json({ error: "Too many messages — please wait a moment." }, { status: 429 });
  }

  const raw = await req.text();
  if (raw.length > 16 * 1024) {
    return NextResponse.json({ error: "Message too large" }, { status: 413 });
  }
  let body: { message?: unknown };
  try {
    body = raw ? (JSON.parse(raw) as { message?: unknown }) : {};
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const message = typeof body?.message === "string" ? body.message.slice(0, 500) : "";
  const settings = await getChatbotSettings();
  if (!settings.enabled) {
    return NextResponse.json({ error: "Chatbot is currently disabled." }, { status: 503 });
  }

  const products = await getProducts();
  const result = chatReply(message, products, settings);

  return NextResponse.json({
    reply: result.reply,
    products: result.products,
    intent: result.intent,
    botName: settings.botName,
  });
}