import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/security";
import { getChatbotSettings, saveChatbotSettings } from "@/server/chatbot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getChatbotSettings());
}

const patchSchema = z.object({
  enabled: z.boolean().optional(),
  botName: z.string().trim().min(1).max(30).optional(),
  greeting: z.string().trim().min(1).max(300).optional(),
  quickReplies: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
});

export async function PATCH(req: Request) {
  if (!requireAdmin(req) || !isSameOrigin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid chatbot settings" },
      { status: 400 }
    );
  }

  const saved = await saveChatbotSettings(parsed.data);
  return NextResponse.json(saved);
}