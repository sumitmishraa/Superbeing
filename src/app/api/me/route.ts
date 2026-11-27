import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db/client";
import { ensureUser, nowIso, readJson, bad } from "@/server/session";
import { cleanText } from "@/lib/validate";

/** The visitor's session, experience-twin profile and consent (Modules 14, 59). */
export async function GET() {
  const user = await ensureUser();
  const [profile, consent] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(schema.profiles.userId, user.id) }),
    db.query.consents.findFirst({ where: eq(schema.consents.userId, user.id) }),
  ]);
  return Response.json({
    user: { id: user.id, phone: user.phone, name: user.name, anonymous: user.anonymous, referralCode: user.referralCode },
    profile: profile ?? null,
    consent: consent ?? { personalisation: false, analytics: true, marketing: false, whatsapp: false },
  });
}

const PROFILE_KEYS = ["goals", "format", "flavour", "budgetPerDay", "rejected", "language", "depth", "routinePref", "channel", "lifeMoment"] as const;

export async function PATCH(req: Request) {
  const user = await ensureUser();
  const body = await readJson<{ consent?: Record<string, unknown>; profile?: Record<string, unknown>; action?: string; name?: string }>(req);
  if (!body) return bad("Invalid request.");
  const at = nowIso();

  if (body.consent) {
    const c = body.consent;
    const prev = await db.query.consents.findFirst({ where: eq(schema.consents.userId, user.id) });
    const next = {
      userId: user.id,
      personalisation: typeof c.personalisation === "boolean" ? c.personalisation : (prev?.personalisation ?? false),
      analytics: typeof c.analytics === "boolean" ? c.analytics : (prev?.analytics ?? true),
      marketing: typeof c.marketing === "boolean" ? c.marketing : (prev?.marketing ?? false),
      whatsapp: typeof c.whatsapp === "boolean" ? c.whatsapp : (prev?.whatsapp ?? false),
      updatedAt: at,
    };
    await db.insert(schema.consents).values(next).onConflictDoUpdate({ target: schema.consents.userId, set: next });
    // Turning personalisation off deletes what it stored, rather than just hiding it.
    if (!next.personalisation) await db.delete(schema.profiles).where(eq(schema.profiles.userId, user.id));
  }

  if (body.action === "clear-history") await db.delete(schema.profiles).where(eq(schema.profiles.userId, user.id));
  if (typeof body.name === "string") await db.update(schema.users).set({ name: cleanText(body.name, 60) }).where(eq(schema.users.id, user.id));

  if (body.profile) {
    const consent = await db.query.consents.findFirst({ where: eq(schema.consents.userId, user.id) });
    if (!consent?.personalisation) return bad("Turn on personalisation to save preferences.", 403);
    const prev = await db.query.profiles.findFirst({ where: eq(schema.profiles.userId, user.id) });
    const patch: Record<string, unknown> = {};
    for (const k of PROFILE_KEYS) if (k in body.profile) patch[k] = body.profile[k];
    const next = {
      userId: user.id,
      goals: Array.isArray(patch.goals) ? (patch.goals as unknown[]).filter((g) => typeof g === "string").slice(0, 8) as string[] : (prev?.goals ?? []),
      rejected: Array.isArray(patch.rejected) ? (patch.rejected as unknown[]).filter((g) => typeof g === "string").slice(0, 30) as string[] : (prev?.rejected ?? []),
      format: typeof patch.format === "string" ? patch.format.slice(0, 20) : (prev?.format ?? null),
      flavour: typeof patch.flavour === "string" ? patch.flavour.slice(0, 30) : (prev?.flavour ?? null),
      budgetPerDay: typeof patch.budgetPerDay === "number" ? Math.round(patch.budgetPerDay) : (prev?.budgetPerDay ?? null),
      language: typeof patch.language === "string" ? patch.language.slice(0, 5) : (prev?.language ?? "en"),
      depth: typeof patch.depth === "string" ? patch.depth.slice(0, 12) : (prev?.depth ?? "simple"),
      routinePref: typeof patch.routinePref === "string" ? patch.routinePref.slice(0, 12) : (prev?.routinePref ?? null),
      channel: typeof patch.channel === "string" ? patch.channel.slice(0, 12) : (prev?.channel ?? "whatsapp"),
      lifeMoment: typeof patch.lifeMoment === "string" ? patch.lifeMoment.slice(0, 20) : (prev?.lifeMoment ?? null),
      updatedAt: at,
    };
    await db.insert(schema.profiles).values(next).onConflictDoUpdate({ target: schema.profiles.userId, set: next });
  }
  return GET();
}
