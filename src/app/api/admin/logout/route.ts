import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
  }
  return NextResponse.json(
    { ok: true },
    {
      headers: {
        "Set-Cookie": "azesa_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
        "Cache-Control": "no-store",
      },
    }
  );
}
