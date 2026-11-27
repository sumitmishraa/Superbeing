import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db/client";
import { ensureUser } from "@/server/session";

/** Referral (Module 44): "Give 15, Get 15". The friend gets 15% off; the referrer's credit unlocks on delivery. */
export async function GET() {
  const user = await ensureUser();
  const rows = await db.select().from(schema.referrals).where(eq(schema.referrals.referrerId, user.id));
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  return Response.json({
    code: user.referralCode,
    stats: { ordered: count("ordered"), rewarded: count("rewarded"), total: rows.length },
    rewardPercent: 15,
    rules: [
      "Your friend gets 15% off their first order with your link.",
      "You get 15% off your next order once their first order is delivered.",
      "Rewards only count for new customers, and never for your own orders.",
    ],
  });
}
