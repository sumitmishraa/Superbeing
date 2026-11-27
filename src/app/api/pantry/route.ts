import { and, desc, eq, ne } from "drizzle-orm";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { ROUTINE_META } from "@/data/truth/graph";
import { predictRefill } from "@/engines/advisor";
import { analyzeStack, itemFromExternal, itemFromSlug, type StackItem } from "@/engines/overlap";
import { cleanText } from "@/lib/validate";
import { db, schema } from "@/server/db/client";
import { bad, ensureUser, newId, nowIso, readJson } from "@/server/session";

type Row = typeof schema.pantry.$inferSelect;

function toItem(r: Row, remaining: number): StackItem | null {
  if (r.slug) return itemFromSlug(r.slug, { id: r.id, remainingServings: remaining });
  return itemFromExternal({ id: r.id, name: r.label, brand: r.brand, ingredients: r.ingredients, remainingServings: remaining, servingsPerDay: r.servingsPerDay });
}

/** My Pantry (Module 22) with predictive refill (Module 23) and the stack check over it. */
export async function GET() {
  const user = await ensureUser();
  const rows = await db.select().from(schema.pantry).where(and(eq(schema.pantry.userId, user.id), ne(schema.pantry.status, "removed"))).orderBy(desc(schema.pantry.createdAt));
  const items = rows.map((r) => {
    const refill = predictRefill({ servingsTotal: r.servingsTotal, servingsPerDay: r.servingsPerDay, startedAt: r.startedAt, usedOverride: r.usedOverride });
    const notStarted = Date.parse(r.startedAt) > Date.now();
    return { ...r, refill: notStarted ? { ...refill, used: 0, remaining: r.servingsTotal, status: "on-its-way" as const } : refill };
  });
  const active = items.filter((i) => i.status === "active");
  const analysis = analyzeStack(active.map((i) => toItem(i, i.refill.remaining)).filter((x): x is StackItem => !!x));
  return Response.json({ items, analysis });
}

interface AddBody {
  slug?: string;
  label?: string;
  brand?: string;
  ingredients?: { name: string; dose?: string }[];
  servingsTotal?: number;
  servingsPerDay?: number;
  usedSoFar?: number;
  owner?: string;
  batch?: string;
  expiry?: string;
  source?: "manual" | "scan";
}

export async function POST(req: Request) {
  const user = await ensureUser();
  const b = await readJson<AddBody>(req);
  if (!b) return bad("Invalid request.");
  const p = b.slug ? PRODUCT_BY_SLUG[b.slug] : undefined;
  if (b.slug && !p) return bad("Unknown product.");
  const per = Math.max(0.25, Math.min(6, Number(b.servingsPerDay) || ROUTINE_META[b.slug ?? ""]?.servingsPerDay || 1));
  const total = Math.max(1, Math.min(1000, Math.floor(Number(b.servingsTotal) || (p ? parseInt(p.packCount, 10) : 30))));
  const ingredients = (Array.isArray(b.ingredients) ? b.ingredients : []).slice(0, 40).map((i) => ({ name: cleanText(i?.name, 120), dose: cleanText(i?.dose, 40) })).filter((i) => i.name);
  const row = {
    id: newId("pan"),
    userId: user.id,
    slug: p?.slug ?? null,
    label: p?.name ?? (cleanText(b.label, 120) || "Supplement"),
    brand: p ? "Superbeing" : cleanText(b.brand, 80) || "Other brand",
    ingredients,
    servingsTotal: total,
    servingsPerDay: per,
    startedAt: nowIso(),
    usedOverride: b.usedSoFar != null ? Math.max(0, Math.min(total, Math.floor(Number(b.usedSoFar)))) : null,
    owner: cleanText(b.owner, 30) || "me",
    batch: cleanText(b.batch, 30) || null,
    expiry: cleanText(b.expiry, 20) || null,
    status: "active",
    source: b.source === "scan" ? "scan" : "manual",
    createdAt: nowIso(),
  };
  await db.insert(schema.pantry).values(row);
  return Response.json({ item: row });
}

/** Pantry actions: used (servings used so far), pause, resume, remove, delay refill, change owner. */
export async function PATCH(req: Request) {
  const user = await ensureUser();
  const b = await readJson<{ id?: string; action?: string; value?: unknown }>(req);
  if (!b?.id || !b.action) return bad("Invalid request.");
  const row = await db.query.pantry.findFirst({ where: and(eq(schema.pantry.id, b.id), eq(schema.pantry.userId, user.id)) });
  if (!row) return bad("Not found.", 404);
  const set: Partial<Row> = {};
  if (b.action === "used") set.usedOverride = Math.max(0, Math.min(row.servingsTotal, Math.floor(Number(b.value) || 0)));
  else if (b.action === "pause") set.status = "paused";
  else if (b.action === "resume") set.status = "active";
  else if (b.action === "remove") set.status = "removed";
  else if (b.action === "finished") set.status = "finished";
  else if (b.action === "owner") set.owner = cleanText(b.value, 30) || "me";
  else if (b.action === "delay" && row.subscriptionId) {
    const sub = await db.query.subscriptions.findFirst({ where: eq(schema.subscriptions.id, row.subscriptionId) });
    if (sub) await db.update(schema.subscriptions).set({ nextShipAt: new Date(Date.parse(sub.nextShipAt) + (Number(b.value) || 7) * 864e5).toISOString() }).where(eq(schema.subscriptions.id, sub.id));
  } else return bad("Unknown action.");
  if (Object.keys(set).length) await db.update(schema.pantry).set(set).where(eq(schema.pantry.id, row.id));
  return GET();
}
