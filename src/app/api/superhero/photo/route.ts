import { eq } from "drizzle-orm";
import { db, ready, schema } from "@/server/db/client";
import { bad, isAdmin } from "@/server/session";
import { getFile } from "@/server/storage";

/**
 * One Superhero photo, streamed through the app so storage URLs stay private.
 * Approved stories are public; pending and rejected ones are visible to an admin only.
 */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") ?? "";
  const n = Number(u.searchParams.get("n") ?? 0);
  await ready();
  const row = await db.query.superheroStories.findFirst({ where: eq(schema.superheroStories.id, id) });
  const photo = row?.photos[n];
  if (!row || !photo) return bad("Not found.", 404);
  const admin = await isAdmin();
  if (row.status !== "approved" && !admin) return bad("Not found.", 404);
  const bytes = await getFile(photo.key);
  if (!bytes) return bad("Not found.", 404);
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": row.status === "approved" ? "public, max-age=3600" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
