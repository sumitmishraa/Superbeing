import { createOrder, listOrders, type CreateOrderBody } from "@/server/orders";
import { bad, ensureUser, readJson } from "@/server/session";

export async function GET() {
  const user = await ensureUser();
  return Response.json({ orders: await listOrders(user.id) });
}

export async function POST(req: Request) {
  const user = await ensureUser();
  const body = await readJson<CreateOrderBody>(req);
  if (!body) return bad("Invalid request.");
  const result = await createOrder(user.id, body);
  if ("error" in result) return bad(result.error!);
  return Response.json(result);
}
