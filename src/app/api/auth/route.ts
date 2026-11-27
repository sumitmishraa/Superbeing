import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db/client";
import { bad, clearUserCookie, ensureUser, nowIso, readJson, setUserCookie } from "@/server/session";
import { cleanIndianMobile } from "@/lib/validate";

/**
 * Phone OTP login (mock). No SMS is sent locally: the code is returned in the response with
 * `devCode` and shown on screen. Wire an SMS/WhatsApp provider before launch.
 */
export async function POST(req: Request) {
  const body = await readJson<{ action?: string; phone?: string; code?: string }>(req);
  if (!body) return bad("Invalid request.");

  if (body.action === "logout") {
    await clearUserCookie();
    return Response.json({ ok: true });
  }

  const phone = cleanIndianMobile(body.phone ?? "");
  if (!phone) return bad("Enter a 10-digit Indian mobile number.");

  if (body.action === "request") {
    const code = String(randomInt(100000, 1000000));
    const row = { phone, code, expiresAt: new Date(Date.now() + 10 * 60e3).toISOString(), attempts: 0 };
    await ensureUser();
    await db.insert(schema.otps).values(row).onConflictDoUpdate({ target: schema.otps.phone, set: row });
    return Response.json({ sent: true, devCode: process.env.NODE_ENV === "production" ? undefined : code });
  }

  if (body.action === "verify") {
    const otp = await db.query.otps.findFirst({ where: eq(schema.otps.phone, phone) });
    if (!otp || otp.expiresAt < nowIso()) return bad("That code has expired. Request a new one.");
    if (otp.attempts >= 5) return bad("Too many attempts. Request a new code.", 429);
    if (otp.code !== String(body.code ?? "").trim()) {
      await db.update(schema.otps).set({ attempts: otp.attempts + 1 }).where(eq(schema.otps.phone, phone));
      return bad("That code doesn't match.");
    }
    await db.delete(schema.otps).where(eq(schema.otps.phone, phone));
    const current = await ensureUser();
    const existing = await db.query.users.findFirst({ where: eq(schema.users.phone, phone) });
    if (existing && existing.id !== current.id) {
      // Merge the anonymous session's data into the existing account.
      for (const t of [schema.pantry, schema.routines, schema.orders, schema.subscriptions, schema.addresses] as const)
        await db.update(t).set({ userId: existing.id }).where(eq(t.userId, current.id));
      await setUserCookie(existing.id);
      return Response.json({ ok: true, merged: true });
    }
    await db.update(schema.users).set({ phone, anonymous: false }).where(eq(schema.users.id, current.id));
    return Response.json({ ok: true });
  }
  return bad("Unknown action.");
}
