/**
 * Shopify Storefront API: headless checkout.
 *
 * The site keeps its own catalogue, pages, cart and bill. Shopify takes over at checkout: the cart is
 * re-created as a Shopify cart and the shopper is sent to Shopify's hosted checkout, which takes the
 * payment and creates the order, the customer record and the stock movement in Shopify admin.
 *
 * Off until SHOPIFY_STORE_DOMAIN and a Storefront token are set (see .env.example), so deploying this
 * file changes nothing: /checkout keeps the site's own flow until the keys are added in Vercel.
 *
 * Product handles in Shopify are the site's slugs (hair-root, massbuild, ...), which is how a cart
 * line finds its Shopify variant. Prices, discounts and delivery fees at checkout are Shopify's.
 */

import { PRODUCT_BY_SLUG } from "@/data/products";

const VERSION = process.env.SHOPIFY_STOREFRONT_API_VERSION || "2026-10";
const MAX_LINES = 20;
/** Carts older than this may have expired on Shopify's side, so a missing cart no longer means "ordered". */
export const CART_TRUST_MS = 9 * 24 * 60 * 60 * 1000;

function config() {
  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim().replace(/^https?:\/\//, "").replace(/\/+$/, "").toLowerCase();
  const privateToken = (process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN ?? "").trim();
  const publicToken = (process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN ?? "").trim();
  return { domain, privateToken, publicToken };
}

/** True when the store domain and at least one Storefront token are configured. */
export function shopifyEnabled(): boolean {
  const { domain, privateToken, publicToken } = config();
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) && !!(privateToken || publicToken);
}

class ShopifyError extends Error {}

async function storefront<T>(query: string, variables: Record<string, unknown>, buyerIp?: string): Promise<T> {
  const { domain, privateToken, publicToken } = config();
  const headers: Record<string, string> = { "content-type": "application/json", accept: "application/json" };
  if (privateToken) {
    // Server-side token; Shopify asks for the shopper's IP with it so its bot protection still works.
    headers["Shopify-Storefront-Private-Token"] = privateToken;
    if (buyerIp) headers["Shopify-Storefront-Buyer-IP"] = buyerIp;
  } else {
    headers["X-Shopify-Storefront-Access-Token"] = publicToken;
  }
  const res = await fetch(`https://${domain}/api/${VERSION}/graphql.json`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new ShopifyError(`Storefront API returned ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length || !json.data) throw new ShopifyError(json.errors?.map((e) => e.message).join("; ") || "Empty Storefront API response");
  return json.data;
}

/**
 * One aliased `product(handle:)` lookup per cart product. This is Shopify's direct lookup, so it does
 * not depend on the Storefront search index (the `products(query:)` search can lag or miss products
 * that are published and active).
 */
function productsQuery(count: number): string {
  const vars = Array.from({ length: count }, (_, i) => `$h${i}: String!`).join(", ");
  const fields = `handle availableForSale
        variants(first: 1) { nodes { id availableForSale } }
        sellingPlanGroups(first: 5) { nodes { sellingPlans(first: 10) { nodes { id } } } }`;
  const body = Array.from({ length: count }, (_, i) => `p${i}: product(handle: $h${i}) { ${fields} }`).join("\n  ");
  return `query SuperbeingVariants(${vars}) {
  ${body}
}`;
}

const CART_CREATE = `
  mutation SuperbeingCart($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }`;

const CART_QUERY = `query SuperbeingCartStatus($id: ID!) { cart(id: $id) { id } }`;

interface ShopifyProduct {
  handle: string;
  availableForSale: boolean;
  variants: { nodes: { id: string; availableForSale: boolean }[] };
  sellingPlanGroups: { nodes: { sellingPlans: { nodes: { id: string }[] } }[] };
}

export interface CheckoutBody {
  lines?: unknown;
  coupon?: unknown;
  attribution?: unknown;
}

export type CheckoutResult = { checkoutUrl: string; cartId: string } | { error: string; status: number };

interface Line {
  slug: string;
  qty: number;
  subscribe: boolean;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Same rules as the site's cart: live products only, 1–9 of each, standard packs; repeats are merged. */
function cleanLines(raw: unknown): Line[] | string {
  if (!Array.isArray(raw) || raw.length === 0) return "Your cart is empty.";
  if (raw.length > MAX_LINES) return "Your cart has too many lines.";
  const merged = new Map<string, Line>();
  for (const v of raw) {
    if (!isObj(v) || typeof v.slug !== "string" || !Object.hasOwn(PRODUCT_BY_SLUG, v.slug)) return "Your cart has a product we no longer sell. Please remove it and try again.";
    const p = PRODUCT_BY_SLUG[v.slug];
    if (p.status !== "live") return `${p.name} isn't available yet. Please remove it and try again.`;
    if (v.option === "trial") return `The trial pack of ${p.name} isn't available at checkout. Please switch to the full bottle.`;
    const qty = typeof v.qty === "number" && Number.isInteger(v.qty) ? Math.min(9, Math.max(1, v.qty)) : 1;
    const subscribe = v.subscribe === true;
    const key = `${v.slug}|${subscribe}`;
    const prev = merged.get(key);
    merged.set(key, { slug: v.slug, subscribe, qty: Math.min(9, (prev?.qty ?? 0) + qty) });
  }
  return [...merged.values()];
}

function cleanCoupon(v: unknown): string | null {
  return typeof v === "string" && /^[A-Za-z0-9_-]{3,40}$/.test(v) ? v.toUpperCase() : null;
}

/** UTM and referral details, saved on the Shopify order as cart attributes (visible in admin). */
function cleanAttributes(v: unknown): { key: string; value: string }[] {
  if (!isObj(v)) return [];
  const out: { key: string; value: string }[] = [];
  for (const [from, key] of [["source", "utm_source"], ["campaign", "utm_campaign"], ["creator", "creator"], ["referral", "referral"]] as const) {
    const value = v[from];
    if (typeof value === "string" && value.trim()) out.push({ key, value: value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 100) });
  }
  out.push({ key: "channel", value: "superbeing-web" });
  return out;
}

/** Builds a Shopify cart from the site's cart and returns the checkout URL to send the shopper to. */
export async function createCheckout(body: CheckoutBody, buyerIp?: string): Promise<CheckoutResult> {
  const lines = cleanLines(body.lines);
  if (typeof lines === "string") return { error: lines, status: 400 };
  const handles = [...new Set(lines.map((l) => l.slug))];
  try {
    const data = await storefront<Record<string, ShopifyProduct | null>>(
      productsQuery(handles.length),
      Object.fromEntries(handles.map((h, i) => [`h${i}`, h])),
      buyerIp,
    );
    const byHandle = new Map<string, ShopifyProduct>();
    handles.forEach((h, i) => {
      const p = data[`p${i}`];
      if (p) byHandle.set(h, p);
    });
    const cartLines: { merchandiseId: string; quantity: number; sellingPlanId?: string }[] = [];
    for (const l of lines) {
      const name = PRODUCT_BY_SLUG[l.slug].name;
      const product = byHandle.get(l.slug);
      const variant = product?.variants.nodes[0];
      if (!product || !variant) return { error: `We couldn't find ${name} at checkout right now. Please try again in a few minutes.`, status: 409 };
      if (!product.availableForSale || !variant.availableForSale) return { error: `${name} is sold out right now. Please remove it to continue.`, status: 409 };
      let sellingPlanId: string | undefined;
      if (l.subscribe) {
        sellingPlanId = product.sellingPlanGroups.nodes.flatMap((g) => g.sellingPlans.nodes)[0]?.id;
        if (!sellingPlanId) return { error: `Monthly delivery isn't available at checkout yet. Switch ${name} to a one-time purchase to continue.`, status: 409 };
      }
      cartLines.push({ merchandiseId: variant.id, quantity: l.qty, ...(sellingPlanId ? { sellingPlanId } : {}) });
    }
    const coupon = cleanCoupon(body.coupon);
    const created = await storefront<{ cartCreate: { cart: { id: string; checkoutUrl: string } | null; userErrors: { message: string }[] } }>(
      CART_CREATE,
      { input: { lines: cartLines, discountCodes: coupon ? [coupon] : [], attributes: cleanAttributes(body.attribution) } },
      buyerIp,
    );
    const cart = created.cartCreate.cart;
    if (!cart || created.cartCreate.userErrors.length) {
      console.error("[shopify] cartCreate", created.cartCreate.userErrors);
      return { error: "We couldn't start checkout. Please try again.", status: 502 };
    }
    if (!/^https:\/\//.test(cart.checkoutUrl)) return { error: "We couldn't start checkout. Please try again.", status: 502 };
    return { checkoutUrl: cart.checkoutUrl, cartId: cart.id };
  } catch (e) {
    console.error("[shopify] checkout", e instanceof Error ? e.message : e);
    return { error: "Checkout is busy right now. Please try again in a moment.", status: 502 };
  }
}

/**
 * Whether a Shopify cart still exists. Shopify removes a cart once its checkout becomes an order, so
 * `false` (soon after creating it) means the shopper paid. null: the id is not a cart id.
 * On a network error we answer `true`, so a hiccup never empties anyone's cart.
 */
export async function cartStillOpen(cartId: string, buyerIp?: string): Promise<boolean | null> {
  if (!/^gid:\/\/shopify\/Cart\/[A-Za-z0-9_-]+(\?key=[A-Za-z0-9_-]+)?$/.test(cartId)) return null;
  try {
    const data = await storefront<{ cart: { id: string } | null }>(CART_QUERY, { id: cartId }, buyerIp);
    return data.cart !== null;
  } catch (e) {
    console.error("[shopify] cart status", e instanceof Error ? e.message : e);
    return true;
  }
}
