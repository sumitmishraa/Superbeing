import { desc, eq } from "drizzle-orm";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { lint } from "@/lib/compliance";
import { cleanIndianMobile, cleanName, cleanText, clampInt } from "@/lib/validate";
import { db, ready, schema } from "@/server/db/client";
import type { StoryPhoto } from "@/server/db/schema";
import { currentUserId, newId, nowIso, bad } from "@/server/session";
import { MAX_UPLOAD_BYTES, clientIp, putFile, rateLimited, sniffImage, stripMetadata } from "@/server/storage";

/**
 * Superhero wall.
 * GET: approved stories only, without phone numbers or anything private.
 * POST (multipart): a new story with up to two photos. It waits for moderation; nothing is shown
 * until a person on the team approves it. The reward is for sharing, never for a particular result.
 */

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function GET() {
  await ready();
  const rows = await db.select().from(schema.superheroStories).where(eq(schema.superheroStories.status, "approved")).orderBy(desc(schema.superheroStories.reviewedAt)).limit(48);
  return Response.json({
    stories: rows.map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city,
      slug: r.slug,
      product: PRODUCT_BY_SLUG[r.slug]?.name ?? null,
      weeks: r.weeks,
      story: r.story,
      photos: r.photos.map((p, n) => ({ n, label: p.label })),
      blurFace: r.blurFace,
    })),
  });
}

export async function POST(req: Request) {
  if (rateLimited(`superhero:${clientIp(req)}`, 5, 60 * 60 * 1000)) return bad("Too many submissions. Please try again in an hour.", 429);
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_UPLOAD_BYTES * 2 + 64_000) return bad("Photos must be 8 MB or smaller.", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("Invalid request.");
  }
  const s = (k: string) => (typeof form.get(k) === "string" ? (form.get(k) as string) : "");

  const name = cleanName(s("name"));
  const phone = cleanIndianMobile(s("phone"));
  const slug = s("slug");
  const story = cleanText(s("story"), 600);
  const weeks = clampInt(Number(s("weeks")), 1, 104);
  const consents = { genuine: s("genuine") === "on", adult: s("adult") === "on", ownPhotos: s("ownPhotos") === "on", feature: s("feature") === "on" };
  if (!name) return bad("Please add your name (letters only).");
  if (!phone) return bad("Please add a valid 10-digit mobile number for your reward.");
  if (!PRODUCT_BY_SLUG[slug]) return bad("Please choose the product you used.");
  if (story.length < 40) return bad("Tell us a little more: at least 40 characters.");
  if (!consents.genuine || !consents.adult || !consents.feature) return bad("Please confirm the three statements at the end of the form.");

  const files = (["before", "now"] as const).map((label) => ({ label, file: form.get(`photo_${label}`) })).filter((x): x is { label: "before" | "now"; file: File } => x.file instanceof File && x.file.size > 0);
  if (files.length && !consents.ownPhotos) return bad("Please confirm the photos are of you and that you took them or own them.");

  const id = newId("hero");
  const photos: StoryPhoto[] = [];
  for (const [n, { label, file }] of files.entries()) {
    if (file.size > MAX_UPLOAD_BYTES) return bad("Each photo must be 8 MB or smaller.", 413);
    const raw = new Uint8Array(await file.arrayBuffer());
    const type = sniffImage(raw);
    if (!type) return bad("Photos must be JPEG, PNG or WebP images.");
    const ref = await putFile(`superhero/${id}/${n}.${EXT[type]}`, stripMetadata(raw, type), type);
    photos.push({ key: ref, label, type });
  }

  await ready();
  const hits = lint(story).hits.map((h) => `${h.term} (${h.why})`);
  await db.insert(schema.superheroStories).values({
    id,
    userId: await currentUserId(),
    name,
    city: cleanText(s("city"), 60) || null,
    slug,
    weeks,
    story,
    photos,
    phone,
    blurFace: s("blurFace") === "on",
    consents,
    flags: hits,
    status: "pending",
    createdAt: nowIso(),
  });
  return Response.json({ ok: true, id });
}
