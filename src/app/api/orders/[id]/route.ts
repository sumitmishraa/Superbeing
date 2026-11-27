import { getOrder, orderAction } from "@/server/orders";
import { bad, ensureUser, readJson } from "@/server/session";

export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  const user = await ensureUser();
  const order = await getOrder(user.id, id);
  return order ? Response.json({ order }) : bad("Order not found.", 404);
}

export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  const user = await ensureUser();
  const body = await readJson<{ action?: string; outcome?: string; reason?: string }>(req);
  if (!body?.action) return bad("Invalid request.");
  const result = await orderAction(user.id, id, body.action, body);
  return "error" in result ? bad(result.error!) : Response.json(result);
}
