import { checkPin, deliveryPromise } from "@/data/truth/operations";

/** Pincode serviceability, delivery promise, COD and trial eligibility (Modules 1, 32, 34). */
export async function GET(req: Request, ctx: RouteContext<"/api/pincode/[pin]">) {
  const { pin } = await ctx.params;
  const svc = checkPin(pin);
  if (!svc) return Response.json({ error: "Enter a valid 6-digit PIN code." }, { status: 400 });
  const slug = new URL(req.url).searchParams.get("slug");
  return Response.json({ serviceability: svc, promise: slug ? deliveryPromise(slug, pin) : null });
}
