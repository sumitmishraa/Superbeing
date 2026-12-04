import { cartStillOpen, createCheckout, shopifyEnabled, type CheckoutBody } from "@/server/shopify";
import { bad, readJson } from "@/server/session";

/** The shopper's IP for Shopify's bot protection (Vercel sets x-forwarded-for). */
function buyerIp(req: Request): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
}

/** POST { lines, coupon, attribution } → { checkoutUrl, cartId }: starts a Shopify checkout for the site's cart. */
export async function POST(req: Request) {
  if (!shopifyEnabled()) return bad("Shopify checkout is not switched on.", 404);
  const body = await readJson<CheckoutBody>(req);
  if (!body) return bad("Invalid request.");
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
