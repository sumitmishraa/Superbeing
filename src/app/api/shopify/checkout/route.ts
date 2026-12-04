import { cartStillOpen, createCheckout, shopifyEnabled, type CheckoutBody } from "@/server/shopify";

/*
 * Deliberately self-contained: this route does not import src/server/session.ts, because that file
 * loads the site's own database at import time, and checkout must keep working without it.
 */

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** The shopper's IP for Shopify's bot protection (Vercel sets x-forwarded-for). */
function buyerIp(req: Request): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
}

/** POST { lines, coupon, attribution } → { checkoutUrl, cartId }: starts a Shopify checkout for the site's cart. */
export async function POST(req: Request) {
  if (!shopifyEnabled()) return bad("Shopify checkout is not switched on.", 404);
  const text = await req.text();
  if (text.length > 64_000) return bad("Invalid request.");
  let body: CheckoutBody;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return bad("Invalid request.");
    body = parsed as CheckoutBody;
  } catch {
    return bad("Invalid request.");
  }
  const result = await createCheckout(body, buyerIp(req));
  if ("error" in result) return bad(result.error, result.status);
  return Response.json(result);
}

/** GET ?cart=<id> → { open }: false once the cart's checkout has become an order. */
export async function GET(req: Request) {
  if (!shopifyEnabled()) return bad("Shopify checkout is not switched on.", 404);
  const id = new URL(req.url).searchParams.get("cart") ?? "";
  const open = await cartStillOpen(id, buyerIp(req));
  if (open === null) return bad("Unknown cart.");
  return Response.json({ open });
}
