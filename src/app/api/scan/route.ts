import { PRODUCTS } from "@/data/products";
import { batchFor, OWN_BARCODES } from "@/data/truth/operations";
import { aiEnabled, readLabel } from "@/server/ai";
import { bad, readJson } from "@/server/session";

/**
 * Scan My Stack input (Module 15): barcode / QR / label photo / manual. Returns a normalised label
 * the client feeds into the overlap engine. Nothing is stored here; adding to the pantry is separate.
 */
export async function POST(req: Request) {
  const b = await readJson<{ kind?: string; code?: string; image?: string }>(req, 6_000_000);
  if (!b?.kind) return bad("Invalid request.");

  if (b.kind === "barcode" || b.kind === "qr") {
    const code = String(b.code ?? "").trim().slice(0, 300);
    // Our pack QR codes point at the passport: /passport/<SKU>/<batch>
    const qr = code.match(/passport\/([A-Z]\d{2})\/([A-Z0-9-]+)/i);
    if (qr) {
      const batch = batchFor(qr[1], qr[2]);
      const p = PRODUCTS.find((x) => x.code.toLowerCase() === qr[1].toLowerCase());
      if (p) return Response.json({ match: { slug: p.slug, batch: batch?.batch ?? null } });
    }
    const slug = OWN_BARCODES[code];
    if (slug) return Response.json({ match: { slug, batch: null } });
    return Response.json({ match: null, message: "We don't recognise this barcode yet. Take a photo of the label or type the ingredients in." });
  }

  if (b.kind === "image") {
    if (!aiEnabled()) return bad("Reading label photos needs the AI service, which isn't switched on here. Type the label in instead.", 503);
    const m = String(b.image ?? "").match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return bad("Send a JPEG, PNG or WebP photo.");
    if (m[2].length > 5_500_000) return bad("That photo is too large. Try a closer, smaller shot.");
    try {
      const label = await readLabel(m[2], m[1] as "image/jpeg" | "image/png" | "image/webp");
      if (!label.readable) return Response.json({ label: null, message: "We couldn't read a supplement label in that photo. Try again in good light, flat and in focus." });
      return Response.json({ label });
    } catch (e) {
      console.warn("[scan] label read failed", e);
      return bad("We couldn't read that photo right now. Type the label in instead.", 502);
    }
  }
  return bad("Unknown scan type.");
}
