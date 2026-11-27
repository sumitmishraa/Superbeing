import { guideReply, aiEnabled, type GuideTurn } from "@/server/ai";
import { bad, readJson } from "@/server/session";

/** SuperGuide conversation endpoint. Stateless: the client sends the last few turns each time. */
export async function POST(req: Request) {
  const b = await readJson<{ turns?: GuideTurn[] }>(req, 24_000);
  const turns = (b?.turns ?? [])
    .filter((t) => t && (t.role === "user" || t.role === "assistant") && typeof t.text === "string")
    .slice(-12)
    .map((t) => ({ role: t.role, text: t.text.slice(0, 2000) }));
  if (!turns.length || turns[turns.length - 1].role !== "user") return bad("Ask a question to start.");
  return Response.json(await guideReply(turns));
}

export async function GET() {
  return Response.json({ ai: aiEnabled() });
}
