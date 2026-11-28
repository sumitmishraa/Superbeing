import { desc } from "drizzle-orm";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { whatsappLink } from "@/lib/whatsapp-link";
import { cleanEmail, cleanIndianMobile, cleanName, cleanPin, cleanText, clampInt } from "@/lib/validate";
import { db, ready, schema } from "@/server/db/client";
import { bad, isAdmin, newId, nowIso, readJson } from "@/server/session";
import { clientIp, rateLimited } from "@/server/storage";

/**
 * Bulk and business enquiries. POST stores the enquiry and returns a WhatsApp link with a
 * pre-filled summary, so the buyer can also reach the team straight away. GET lists them (admin).
 * Prices are quoted per order: no discount tiers are promised on the site.
 */

const BUYERS = ["corporate", "gym", "clinic", "retail", "gifting", "other"];
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/;
const MIN_QTY = 10;

export async function GET() {
  await ready();
  if (!(await isAdmin())) return bad("Sign in as admin.", 401);
  const rows = await db.select().from(schema.bulkEnquiries).orderBy(desc(schema.bulkEnquiries.createdAt)).limit(200);
  return Response.json({ enquiries: rows });
}

export async function POST(req: Request) {
  if (rateLimited(`bulk:${clientIp(req)}`, 8, 60 * 60 * 1000)) return bad("Too many enquiries. Please try again later.", 429);
  const b = await readJson<Record<string, unknown>>(req, 16_000);
  if (!b) return bad("Invalid request.");
  const business = cleanText(b.business, 120);
  const contact = cleanName(b.contact);
  const phone = cleanIndianMobile(b.phone);
  const email = cleanEmail(b.email);
  const buyerType = BUYERS.includes(String(b.buyerType)) ? String(b.buyerType) : null;
  const gstin = cleanText(b.gstin, 15).toUpperCase();
  const pan = cleanText(b.pan, 10).toUpperCase();
  const city = cleanText(b.city, 60);
  const state = cleanText(b.state, 60);
  const pin = cleanPin(b.pin);
  const lines = (Array.isArray(b.lines) ? b.lines : [])
    .map((l) => ({ slug: String((l as { slug?: unknown }).slug ?? ""), qty: clampInt(Number((l as { qty?: unknown }).qty), 0, 100000) }))
    .filter((l) => PRODUCT_BY_SLUG[l.slug] && l.qty > 0)
    .slice(0, 12);

  if (business.length < 2) return bad("Please add your business or organisation name.");
  if (!contact) return bad("Please add a contact name (letters only).");
  if (!phone) return bad("Please add a valid 10-digit mobile number.");
  if (!email) return bad("Please add a valid email address.");
  if (!buyerType) return bad("Please tell us what kind of buyer you are.");
  if (gstin && !GSTIN.test(gstin)) return bad("That GSTIN doesn't look right. It has 15 characters, like 29ABCDE1234F1Z5.");
  if (pan && !PAN.test(pan)) return bad("That PAN doesn't look right. It has 10 characters, like ABCDE1234F.");
  if (!city || !state || !pin) return bad("Please add city, state and PIN code.");
  if (!lines.length) return bad("Please add at least one product and quantity.");
  if (lines.some((l) => l.qty < MIN_QTY)) return bad(`Bulk orders start at ${MIN_QTY} packs per product.`);

  await ready();
  const id = newId("bulk");
  await db.insert(schema.bulkEnquiries).values({
    id,
    business,
    contact,
    phone,
    email,
    buyerType,
    gstin: gstin || null,
    pan: pan || null,
    city,
    state,
    pin,
    lines,
    neededBy: /^\d{4}-\d{2}-\d{2}$/.test(String(b.neededBy ?? "")) ? String(b.neededBy) : null,
    notes: cleanText(b.notes, 800) || null,
    status: "new",
    createdAt: nowIso(),
  });
  const mrp = lines.reduce((n, l) => n + PRODUCT_BY_SLUG[l.slug].price * l.qty, 0);
  const summary = `Bulk enquiry ${id} from ${business} (${city}): ${lines.map((l) => `${l.qty} x ${PRODUCT_BY_SLUG[l.slug].name.replace("™", "")}`).join(", ")}. MRP value ${formatINR(mrp)}.`;
  return Response.json({ ok: true, id, whatsapp: whatsappLink(summary) });
}
