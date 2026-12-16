import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimit as rateLimitLocal } from "@/lib/security";

type Row = { count?: number | string };

/**
 * Fixed-window rate limit that works across serverless instances.
 *
 * 1. In-memory bucket first (cheap, protects even if the DB is unreachable).
 * 2. Postgres upsert (`rate_limits`, one row per key) so the count is shared by
 *    every instance, not just the one that happened to serve the request.
 *
 * Fails OPEN to the in-memory result if the DB errors — a DB blip shouldn't
 * lock out checkout.
 */
export async function rateLimitShared(
  key: string,
  limit: number,
  windowMs = 60_000
): Promise<boolean> {
  if (!rateLimitLocal(key, limit, windowMs)) return false;

  try {
    const resetAt = new Date(Date.now() + windowMs);
    const res = await db.execute(sql`
      insert into rate_limits (key, count, reset_at)
      values (${key}, 1, ${resetAt})
      on conflict (key) do update set
        count = case when rate_limits.reset_at <= now() then 1 else rate_limits.count + 1 end,
        reset_at = case when rate_limits.reset_at <= now() then excluded.reset_at else rate_limits.reset_at end
      returning count
    `);
    const rows = ((res as unknown as { rows?: Row[] }).rows ?? (res as unknown as Row[])) || [];
    const count = Number(rows[0]?.count ?? 0);
    // Opportunistic cleanup of stale buckets (1% of calls).
    if (Math.random() < 0.01) {
      void db
        .execute(sql`delete from rate_limits where reset_at < now() - interval '1 day'`)
        .catch(() => undefined);
    }
    return count <= limit;
  } catch {
    // DB unavailable — the in-memory verdict above already passed.
    return true;
  }
}

/** Remove every bucket for a key (used in tests / manual unlock). */
export async function resetRateLimit(key: string): Promise<void> {
  try {
    await db.execute(sql`delete from rate_limits where key = ${key}`);
  } catch {
    /* ignore */
  }
}
