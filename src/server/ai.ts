/**
 * SuperGuide (Module 11) and label reading (Module 15).
 *
 * Hybrid by design: the deterministic engines answer every question with or without a key. When
 * ANTHROPIC_API_KEY is set, Claude handles language (any Indian language in, the same language out)
 * and calls the SAME engines as tools, so facts never come from the model. Every model sentence goes
 * through the compliance linter; product benefits are rendered by the UI from product.claims.
 */

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { PRODUCTS, PRODUCT_BY_SLUG } from "@/data/products";
import { NUTRIENTS, nutrientKeyFor } from "@/data/truth/nutrients";
import { TRUTH, TRUTH_BY_SLUG } from "@/data/truth/graph";
import { GOALS } from "@/data/truth/goals";
import { scienceFor } from "@/data/truth/science";
import { giveMeOne, noBuy, parseIntent, visibleGoals, type GiveMeOneResult } from "@/engines/advisor";
import { analyzeStack, itemFromExternal, itemFromSlug, type StackAnalysis, type StackItem } from "@/engines/overlap";
import { prepareCart, type PrepareResult } from "@/engines/prepare";
import { isRecommendable, MEDICAL_CONTEXT, recommendableSlug, sanitize, SAFE_FALLBACK } from "@/lib/compliance";
import { perDayLabel, perServe } from "@/lib/pricing";

export const MODEL = process.env.SUPERGUIDE_MODEL ?? "claude-opus-5-5";
export const aiEnabled = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

let client: Anthropic | null = null;
const anthropic = () => (client ??= new Anthropic());

export type GuideCard =
  | { type: "product"; slug: string; note?: string }
  | { type: "pick"; result: GiveMeOneResult }
  | { type: "stack"; analysis: StackAnalysis; labels: string[] }
  | { type: "compare"; slugs: string[] }
  | { type: "escalate"; kind: "expert" | "doctor" | "human" | "adverse-event"; reason: string }
  | { type: "link"; href: string; label: string }
  /** v9 Get me sorted: a cart prepared from the shopper's request. The shopper reviews it; nothing is bought. */
  | { type: "prepared"; result: PrepareResult };

export interface GuideReply {
  text: string;
  cards: GuideCard[];
  followUps: string[];
  mode: "ai" | "rules";
}

export interface GuideTurn {
  role: "user" | "assistant";
  text: string;
}

/* ───────── Shared helpers ───────── */

function productsMentioned(text: string): string[] {
  const t = text.toLowerCase();
  return PRODUCTS.filter((p) => {
    const base = p.name.toLowerCase().replace(/[™®²]/g, "").replace(/\s+/g, " ").trim();
    const short = base.split(/[ +–-]/)[0];
    return t.includes(base) || t.includes(p.slug.replace(/-/g, " ")) || (short.length > 4 && t.includes(short));
  }).map((p) => p.slug);
}

function productsWithNutrient(name: string): string[] {
  const key = nutrientKeyFor(name);
  if (key === "other") return [];
  return TRUTH.filter((n) => n.perDay[key] && isRecommendable(n.product)).map((n) => n.slug);
}

function explain(slug: string) {
  const s = scienceFor(slug);
  const n = TRUTH_BY_SLUG[slug];
  if (!s || !n) return null;
  return {
    name: n.product.name,
    permittedClaims: n.product.claims,
    threeThings: s.three,
    sixtySeconds: s.s60,
    actives: n.actives.map((l) => ({ name: l.name, dose: l.dose, purpose: l.purpose })),
    warnings: n.product.safety,
    allergens: n.product.allergens,
    diet: n.product.diet,
    pricePerDay: perDayLabel(perServe(n.product, "standard")),
    trial: n.product.trialPack ?? null,
  };
}

/* ───────── Rules mode (no API key, or as the fallback) ───────── */

export function rulesReply(turns: GuideTurn[]): GuideReply {
  const last = [...turns].reverse().find((t) => t.role === "user")?.text ?? "";
  const intent = parseIntent(last);

  if (intent.medical || /side effect|reaction|rash|vomit|allerg(y|ic) reaction|unwell after/i.test(last)) {
    const adverse = /side effect|reaction|rash|vomit|unwell after/i.test(last);
    return {
      text: adverse
        ? "I'm sorry you're feeling unwell. Please stop using the product and speak to a doctor. If it's urgent, call your local emergency number. I've opened a priority request so our team can follow up."
        : "That's a question for a professional who knows your health history. I can still show you every dose on our labels so you can take them along. Want me to connect you to our nutrition team?",
      cards: [{ type: "escalate", kind: adverse ? "adverse-event" : "expert", reason: adverse ? "Possible reaction reported" : "Health condition or medication mentioned" }],
      followUps: ["Show me the full label", "Talk to a nutrition expert", "Food First ideas instead"],
      mode: "rules",
    };
  }
  if (intent.orderHelp) {
    return { text: "You can track, cancel or return orders from your account. Here's the quickest way in.", cards: [{ type: "link", href: "/account?tab=orders", label: "My orders" }, { type: "escalate", kind: "human", reason: "Order help" }], followUps: ["Where is my order?", "How do returns work?"], mode: "rules" };
  }
  const named = productsMentioned(last);
  if (intent.compare && named.length >= 2) return { text: "Here they are side by side: format, every active and dose, price per day and warnings.", cards: [{ type: "compare", slugs: named.slice(0, 3) }], followUps: ["Which one is simpler to take?", "Can I take these together?"], mode: "rules" };
  if (/together|combine|with my|along with|stack/i.test(last) && named.length >= 2) {
    const items = named.map((s) => itemFromSlug(s)).filter((x): x is StackItem => !!x);
    const a = analyzeStack(items);
    return { text: a.summary === "simple" ? "These two don't share any active ingredients worth flagging. Each label's own warnings still apply." : "Here's what they share. Where a nutrient is worth a second look, I've said so. This is a label check, not a medical assessment.", cards: [{ type: "stack", analysis: a, labels: items.map((i) => i.label) }], followUps: ["Scan something I already take", "Talk to a pharmacist"], mode: "rules" };
  }
  if (named.length === 1) {
    const e = explain(named[0]);
    if (e) return { text: `${e.name}: ${e.threeThings.how} ${e.threeThings.know}`, cards: [{ type: "product", slug: named[0] }], followUps: ["Explain the science in 60 seconds", "Do I even need this?", "Is there a trial pack?"], mode: "rules" };
  }
  const ingredientHit = last.match(/\b(magnesium|iron|zinc|ashwagandha|ksm-66|omega|fish oil|collagen|biotin|probiotic|fibre|fiber|electrolyte|sodium|vitamin d|b12|saffron|theanine|glycine)\b/i);
  if (ingredientHit && !intent.goals.length) {
    const slugs = productsWithNutrient(ingredientHit[1]);
    const info = NUTRIENTS[nutrientKeyFor(ingredientHit[1])];
    return { text: `${info.label}: ${info.purpose} ${slugs.length ? `It's in ${slugs.length} of our products.` : "None of our current products contain it."}`, cards: slugs.slice(0, 4).map((slug) => ({ type: "product" as const, slug })), followUps: ["Which has the most?", "Food sources instead"], mode: "rules" };
  }
  if (intent.goals.length || intent.wantsOne) {
    const result = giveMeOne({ query: last, goal: intent.goals[0] });
    const text =
      result.outcome === "product" ? `One place to start: ${PRODUCT_BY_SLUG[result.slug!].name}. ${result.why[0] ?? ""}`
      : result.outcome === "finish-current" ? result.why[0]
      : result.outcome === "expert" ? result.why[0]
      : "You may not need a product for this. Start here:";
    return { text, cards: [{ type: "pick", result }], followUps: ["Something easier to carry", "Cheaper option", "Talk to an expert"], mode: "rules" };
  }
  return {
    text: "Tell me what you're trying to sort out, like bloating after dinner, a hot commute or winding down at night, and I'll suggest one place to start. I can also check what you already take.",
    cards: [],
    followUps: visibleGoals().slice(0, 4).map((g) => g.question),
    mode: "rules",
  };
}

/* ───────── AI mode: Claude + the same engines as tools ───────── */

const SYSTEM = `You are SuperGuide, the shopping and education assistant for Superbeing Nutrition (Nuvexa Biotech, Bengaluru), an Indian food-supplement brand regulated by FSSAI and ASCI.

How to answer:
- Keep replies short and plain: two to four sentences, friendly, no lists unless comparing.
- Reply in the language the shopper writes in (English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Punjabi or a mix). Use natural, everyday wording, not word-for-word translation. Keep product names in English.
- Ask at most one follow-up question, and only when you can't help without it.
- Always use the tools for any fact about a product, ingredient, dose, price or overlap. Never state a dose, benefit or price from memory.
- When a tool returns product cards, the website shows each product's approved claims under your reply. Do not restate benefits yourself; describe format, timing, price per day and what's in it.
- "Food First": if food or a habit would do the job, say so. Not buying is a fine outcome.
- When the shopper asks you to put a set together for several needs, or gives a monthly budget, use prepare_cart. It only prepares a cart for the shopper to review; never say anything has been bought or added.

Hard rules (regulatory, never break):
- Never say a product treats, cures, prevents or heals anything. Never name diseases or conditions as targets. Never promise results or speed of results. Never mention weight loss, fat burning, hangovers, ORS, or any prescription drug brand.
- Never recommend products the tools mark unavailable or coming soon.
- If the shopper mentions a medical condition, pregnancy, breastfeeding, medication, a child, or a reaction to a product, do not recommend anything: call the escalate tool and suggest a doctor, pharmacist or our nutrition team.
- "Can I take these together?" is a label comparison, not a medical interaction check. Say so when you answer it.
- Never write reviews, testimonials or invented statistics.`;

const tools: Anthropic.Beta.BetaTool[] = [
  {
    name: "find_products",
    description: "Pick one starting product (or Food First / finish-current / expert) for a goal. Use for any 'what should I take' question.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        goal: { type: "string", enum: GOALS.filter((g) => !g.flag).map((g) => g.id) },
        format: { type: "string", enum: ["drink", "tablet", "on-the-go", "no-water", "any"] },
        budget_per_day: { type: ["integer", "null"] },
        line: { type: ["string", "null"], enum: ["women", "men", "everyone", null] },
      },
      required: ["goal", "format", "budget_per_day", "line"],
      additionalProperties: false,
    },
  },
  {
    name: "explain_product",
    description: "Facts about one product: approved claims, 3 things to know, actives with doses and purpose, warnings, allergens, price per day, trial pack.",
    strict: true,
    input_schema: { type: "object", properties: { slug: { type: "string", enum: PRODUCTS.map((p) => p.slug) } }, required: ["slug"], additionalProperties: false },
  },
  {
    name: "compare_products",
    description: "Show 2–3 products side by side (the site renders the table).",
    strict: true,
    input_schema: { type: "object", properties: { slugs: { type: "array", items: { type: "string", enum: PRODUCTS.map((p) => p.slug) } } }, required: ["slugs"], additionalProperties: false },
  },
  {
    name: "check_stack",
    description: "Label overlap check for products taken together: shared nutrients with totals, duplicates, mandatory warnings, when to see a professional. Other brands can be given as name + ingredients.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        slugs: { type: "array", items: { type: "string", enum: PRODUCTS.map((p) => p.slug) } },
        other_products: { type: "array", items: { type: "object", properties: { name: { type: "string" }, ingredients: { type: "array", items: { type: "object", properties: { name: { type: "string" }, dose: { type: "string" } }, required: ["name", "dose"], additionalProperties: false } } }, required: ["name", "ingredients"], additionalProperties: false } },
        takes_medication: { type: "boolean" },
      },
      required: ["slugs", "other_products", "takes_medication"],
      additionalProperties: false,
    },
  },
  {
    name: "do_i_need_it",
    description: "No-Buy check for one product: buy / try smaller / finish current / replace / food first / professional review.",
    strict: true,
    input_schema: { type: "object", properties: { slug: { type: "string", enum: PRODUCTS.map((p) => p.slug) } }, required: ["slug"], additionalProperties: false },
  },
  {
    name: "products_with_ingredient",
    description: "Which of our available products contain an ingredient or nutrient, with amounts.",
    strict: true,
    input_schema: { type: "object", properties: { ingredient: { type: "string" } }, required: ["ingredient"], additionalProperties: false },
  },
  {
    name: "prepare_cart",
    description: "Get me sorted: turn the shopper's request (needs, diet, budget) into a prepared cart of up to three products within a monthly budget, delivery included. Leaves out clashing products and routes medical or pregnancy requests to an expert. The shopper reviews the cart and adds it themselves; nothing is bought.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        request: { type: "string" },
        monthly_budget: { type: ["integer", "null"] },
        safety: { type: "string", enum: ["none", "pregnant", "medication"] },
      },
      required: ["request", "monthly_budget", "safety"],
      additionalProperties: false,
    },
  },
  {
    name: "escalate",
    description: "Hand off to a human: nutrition expert, doctor/pharmacist advice, customer support, or an adverse-event report.",
    strict: true,
    input_schema: { type: "object", properties: { kind: { type: "string", enum: ["expert", "doctor", "human", "adverse-event"] }, reason: { type: "string" } }, required: ["kind", "reason"], additionalProperties: false },
  },
];

type ToolInput = Record<string, unknown>;

function runTool(name: string, input: ToolInput, cards: GuideCard[]): unknown {
  switch (name) {
    case "find_products": {
      const result = giveMeOne({ goal: String(input.goal), format: input.format as never, budgetPerDay: (input.budget_per_day as number | null) ?? null, line: (input.line === "everyone" ? undefined : (input.line as never)) ?? undefined });
      cards.push({ type: "pick", result });
      return { ...result, productName: result.slug ? PRODUCT_BY_SLUG[result.slug]?.name : null };
    }
    case "explain_product": {
      const slug = String(input.slug);
      if (!recommendableSlug(slug)) return { unavailable: true, note: "Coming soon. No details or claims can be shared yet." };
      cards.push({ type: "product", slug });
      return explain(slug);
    }
    case "compare_products": {
      const slugs = (input.slugs as string[]).filter(recommendableSlug).slice(0, 3);
      cards.push({ type: "compare", slugs });
      return slugs.map((s) => explain(s));
    }
    case "check_stack": {
      const items = [
        ...(input.slugs as string[]).map((s) => itemFromSlug(s)).filter((x): x is StackItem => !!x),
        ...(input.other_products as { name: string; ingredients: { name: string; dose: string }[] }[]).map((o) => itemFromExternal({ name: o.name, ingredients: o.ingredients })),
      ];
      const analysis = analyzeStack(items, { takesMedication: !!input.takes_medication });
      cards.push({ type: "stack", analysis, labels: items.map((i) => i.label) });
      return analysis;
    }
    case "do_i_need_it":
      return noBuy({ slug: String(input.slug) });
    case "products_with_ingredient": {
      const slugs = productsWithNutrient(String(input.ingredient));
      const key = nutrientKeyFor(String(input.ingredient));
      slugs.slice(0, 4).forEach((slug) => cards.push({ type: "product", slug }));
      return slugs.map((s) => ({ slug: s, name: PRODUCT_BY_SLUG[s].name, perDay: TRUTH_BY_SLUG[s].perDay[key] }));
    }
    case "prepare_cart": {
      const budget = typeof input.monthly_budget === "number" && input.monthly_budget > 0 ? Math.min(input.monthly_budget, 100000) : null;
      const result = prepareCart({ request: String(input.request ?? "").slice(0, 300), budget, safety: input.safety as never });
      cards.push({ type: "prepared", result });
      return { ...result, lines: result.lines.map((l) => ({ ...l, name: PRODUCT_BY_SLUG[l.slug]?.name })), note: "Prepared only. The shopper reviews it and adds it to their bag. Items already at home are checked on the Get me sorted page (/get-me-sorted)." };
    }
    case "escalate": {
      cards.push({ type: "escalate", kind: input.kind as never, reason: String(input.reason).slice(0, 200) });
      return { ok: true, message: "A request has been opened. The shopper will see contact options." };
    }
  }
  return { error: "Unknown tool" };
}

export async function aiReply(turns: GuideTurn[]): Promise<GuideReply> {
  const last = [...turns].reverse().find((t) => t.role === "user")?.text ?? "";
  // Medical context never reaches the model or a recommendation: it always goes to a professional.
  if (MEDICAL_CONTEXT.test(last)) return { ...rulesReply(turns), mode: "ai" };
  const messages: Anthropic.Beta.BetaMessageParam[] = turns.slice(-12).map((t) => ({ role: t.role, content: t.text.slice(0, 2000) }));
  const cards: GuideCard[] = [];
  let text = "";
  for (let i = 0; i < 5; i++) {
    const response = await anthropic().beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      output_config: { effort: "low" },
      tools,
      messages,
    });
    if (response.stop_reason === "refusal") return { ...rulesReply(turns), mode: "ai" };
    text = response.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text").map((b) => b.text).join("\n").trim();
    if (response.stop_reason !== "tool_use") break;
    messages.push({ role: "assistant", content: response.content });
    const results: Anthropic.Beta.BetaToolResultBlockParam[] = response.content
      .filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use")
      .map((b) => {
        let out: unknown;
        try {
          out = runTool(b.name, b.input as ToolInput, cards);
        } catch (e) {
          return { type: "tool_result" as const, tool_use_id: b.id, content: String(e), is_error: true };
        }
        return { type: "tool_result" as const, tool_use_id: b.id, content: JSON.stringify(out) };
      });
    messages.push({ role: "user", content: results });
  }
  const clean = sanitize(text || SAFE_FALLBACK);
  const intent = parseIntent(last);
  return {
    text: clean.text,
    cards: dedupeCards(cards),
    followUps: intent.goals.length ? ["Something easier to carry", "Do I even need this?", "Compare options"] : ["Give me one", "Check what I already take", "Food First ideas"],
    mode: "ai",
  };
}

function dedupeCards(cards: GuideCard[]): GuideCard[] {
  const seen = new Set<string>();
  return cards.filter((c) => {
    const k = c.type === "product" ? `p:${c.slug}` : c.type === "compare" ? `c:${c.slugs.join()}` : `${c.type}:${JSON.stringify(c).length}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function guideReply(turns: GuideTurn[]): Promise<GuideReply> {
  if (!aiEnabled()) return rulesReply(turns);
  try {
    return await aiReply(turns);
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.warn("[superguide] falling back to rules:", e.status, e.message);
    else console.warn("[superguide] falling back to rules:", e);
    return rulesReply(turns);
  }
}

/* ───────── Label reading for Scan My Stack ───────── */

const LabelSchema = z.object({
  readable: z.boolean(),
  brand: z.string(),
  product: z.string(),
  serving: z.string(),
  suggestedUse: z.string(),
  servingsPerPack: z.number().nullable(),
  ingredients: z.array(z.object({ name: z.string(), dose: z.string() })),
  warnings: z.array(z.string()),
});
export type LabelRead = z.infer<typeof LabelSchema>;

export async function readLabel(imageBase64: string, mediaType: "image/jpeg" | "image/png" | "image/webp"): Promise<LabelRead> {
  const response = await anthropic().messages.parse({
    model: MODEL,
    max_tokens: 4000,
    output_config: { effort: "low", format: zodOutputFormat(LabelSchema) },
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
          {
            type: "text",
            text: "Read this supplement label exactly as printed. Extract brand, product name, serving size, the suggested use as written on the label, servings per pack, every ingredient with its amount per serving (dose exactly as printed, e.g. '18 mg', '1,000 IU', '10 billion CFU'; empty string if not shown), and any warnings. Do not add or infer anything that is not printed. If the image is not a readable supplement label, set readable to false.",
          },
        ],
      },
    ],
  });
  return response.parsed_output ?? { readable: false, brand: "", product: "", serving: "", suggestedUse: "", servingsPerPack: null, ingredients: [], warnings: [] };
}
