import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@libsql/client";
import { FOODS } from "@/data/foods";
import { closeGap, fitsDiet, plateTotals, proteinTarget, verdict, SAMPLE_DAY } from "@/engines/food";
import { prepareCart } from "@/engines/prepare";
import { analyzeStack, itemFromSlug, type StackItem } from "@/engines/overlap";
import { HEAD_TARGET, targetModel } from "@/engines/economics";
import { WORLDS, TOOL_COUNT } from "@/data/universe";
import { IDEAS } from "@/data/ideas";
import { CHANGES } from "@/data/changes";
import { EVIDENCE } from "@/data/evidence";
import { MODES } from "@/lib/modes";
import { BLOCKED_SKUS, lint, recommendableSlug } from "@/lib/compliance";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { BADGES, CHALLENGE, MATCH, QUIZ } from "@/data/play";

const root = process.cwd();

describe("food check", () => {
  it("adds up portions from IFCT values", () => {
    // 1 katori toor dal = 30 g raw × 21.7 g/100 g = 6.51 g protein.
    const t = plateTotals([{ id: "toor-dal", qty: 1 }]);
    assert.equal(t.protein, 6.5);
    assert.equal(t.fibre, 2.7);
  });
  it("ignores unknown foods and clamps portions", () => {
    const t = plateTotals([{ id: "__proto__", qty: 3 }, { id: "roti", qty: 99 }]);
    assert.equal(t.lines.length, 1);
    assert.equal(t.lines[0].qty, 6);
  });
  it("uses the ICMR-NIN protein RDA and the cereal-diet footnote", () => {
    assert.equal(proteinTarget(60), 49.8);
    assert.equal(proteinTarget(60, true), 60);
    assert.equal(proteinTarget(5), proteinTarget(30));
  });
  it("finds a protein gap in a typical cereal-heavy day and flags cereal share", () => {
    const v = verdict(SAMPLE_DAY, 60);
    assert.ok(v.protein.gap > 0);
    assert.ok(v.notes.some((n) => n.includes("roti, rice and millets")));
  });
  it("suggests only foods that fit the diet, one per group", () => {
    for (const diet of ["veg", "vegan", "egg"] as const) {
      const s = closeGap("protein", 20, diet);
      assert.ok(s.length > 0);
      assert.ok(s.every((x) => fitsDiet(x.food, diet)));
      assert.equal(new Set(s.map((x) => x.food.group)).size, s.length);
    }
    assert.deepEqual(closeGap("fibre", 0, "veg"), []);
  });
  it("every food carries an IFCT code", () => {
    assert.ok(FOODS.every((f) => /^[A-Z]\d{3}$/.test(f.ifct)));
  });
});

describe("get me sorted", () => {
  const budgets = [1500, 2500, 4000, 7000, null];
  const requests = ["hair fall, I'm vegetarian", "stress and sleep", "strength at the gym and skin", "iron and period support for her, and hair", "basics for a vegetarian", "nothing specific"];
  it("never prepares blocked or unavailable SKUs and never exceeds the budget", () => {
    for (const request of requests)
      for (const budget of budgets) {
        const r = prepareCart({ request, budget });
        for (const l of r.lines) {
          assert.ok(recommendableSlug(l.slug), `${l.slug} not recommendable`);
          assert.ok(!BLOCKED_SKUS.has(PRODUCT_BY_SLUG[l.slug].code));
          assert.equal(l.subscribe, false);
        }
        if (budget != null) assert.ok(r.total <= budget, `${request} @ ${budget}: ${r.total}`);
        if (r.status !== "ready") assert.equal(r.lines.length, 0);
      }
  });
  it("routes medical context to a person, never a cart", () => {
    const r = prepareCart({ request: "hair fall, I take thyroid medicine", budget: 5000 });
    assert.equal(r.status, "expert");
    assert.equal(r.lines.length, 0);
  });
  it("never pairs Hair Root with Women Monthly (iron)", () => {
    const r = prepareCart({ request: "hair fall and period cycle support for women", budget: null });
    const slugs = r.lines.map((l) => l.slug);
    assert.ok(!(slugs.includes("hair-root") && slugs.includes("women-monthly-nutrition")));
  });
  it("leaves out what is already at home", () => {
    const r = prepareCart({ request: "hair fall", budget: null, pantry: [{ slug: "hair-root", remainingServings: 40 }] });
    assert.ok(!r.lines.some((l) => l.slug === "hair-root"));
  });
  it("says when nothing fits a tiny budget", () => {
    const r = prepareCart({ request: "hair fall", budget: 500 });
    assert.equal(r.status, "over-budget");
  });
});

describe("head's target model", () => {
  it("reproduces ₹135, ₹307.5, 35% and 2,491 orders a day", () => {
    const t = targetModel(HEAD_TARGET);
    assert.equal(t.firstOrder, 135);
    assert.equal(t.cohort, 307.5);
    assert.equal(t.grossMargin, 0.35);
    assert.equal(t.ordersPerDay, 2491);
    assert.equal(t.breakEvenCac, 557.5);
  });
  it("shows the first-order loss at market CAC", () => {
    assert.equal(targetModel({ ...HEAD_TARGET, cac: 1000 }).firstOrder, -615);
  });
});

describe("universe", () => {
  it("has five worlds and every tool link is a real route", () => {
    assert.equal(WORLDS.length, 5);
    assert.ok(TOOL_COUNT >= 20);
    for (const w of WORLDS)
      for (const t of w.tools) {
        const p = t.href.split(/[?#]/)[0];
        const dir = p === "/" ? "" : p;
        const routeFile = p.startsWith("/universe/") ? path.join(root, "src/app/universe/[world]/page.tsx") : path.join(root, "src/app", dir, "page.tsx");
        assert.ok(existsSync(routeFile), `${t.href} has no route (${routeFile})`);
      }
  });
});

describe("prepared carts pass the same overlap check as Scan My Stack", () => {
  const requests = ["hair fall, I am vegetarian", "hair fall and periods", "vegetarian, hair, skin and gym", "stress, sleep, hair and vegetarian gaps", "everything for a vegetarian woman"];
  for (const request of requests)
    it(request, () => {
      const r = prepareCart({ request, budget: null });
      const items = r.lines.map((l) => itemFromSlug(l.slug, { id: l.slug })).filter((x): x is StackItem => !!x);
      const a = analyzeStack(items, { takesMedication: false });
      assert.equal(a.overlaps.filter((o) => o.review).length, 0, `review overlap in ${r.lines.map((l) => l.slug).join(" + ")}`);
      assert.equal(a.duplicates.length, 0);
    });
  it("vegetarian + hair: never Hair Root with Vegetarian Complete (36 mg iron together)", () => {
    const slugs = prepareCart({ request: "hair fall, I am vegetarian", budget: null }).lines.map((l) => l.slug);
    assert.ok(!(slugs.includes("hair-root") && slugs.includes("indian-vegetarian-complete")), slugs.join(" + "));
  });
});

describe("one vote per person", () => {
  it("the votes migration rejects a second vote on the same idea by the same user", async () => {
    const file = readdirSync(path.join(root, "drizzle")).find((f) => /^0002_.*\.sql$/.test(f));
    assert.ok(file, "votes migration missing");
    const db = createClient({ url: ":memory:" });
    for (const stmt of readFileSync(path.join(root, "drizzle", file!), "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.execute(stmt);
    await db.execute({ sql: "INSERT INTO votes (user_id, idea, created_at) VALUES (?, ?, ?)", args: ["u1", "veg", "2026-12-18T00:00:00Z"] });
    await db.execute({ sql: "INSERT INTO votes (user_id, idea, created_at) VALUES (?, ?, ?)", args: ["u2", "veg", "2026-12-18T00:00:00Z"] });
    await assert.rejects(db.execute({ sql: "INSERT INTO votes (user_id, idea, created_at) VALUES (?, ?, ?)", args: ["u1", "veg", "2026-12-18T00:01:00Z"] }));
    const n = await db.execute("SELECT count(*) AS n FROM votes");
    assert.equal(Number(n.rows[0].n), 2);
  });
});

describe("spec coverage: every claimed item has a real file behind it", () => {
  const cov = JSON.parse(readFileSync(path.join(root, "docs/spec-coverage.json"), "utf8")) as { statuses: Record<string, string>; items: { id: string; status: string; evidence: string[] }[] };
  it("ids are unique and statuses are known", () => {
    assert.equal(new Set(cov.items.map((i) => i.id)).size, cov.items.length);
    for (const i of cov.items) assert.ok(i.status in cov.statuses, i.id);
  });
  for (const i of cov.items.filter((x) => ["live", "returned", "new", "partial"].includes(x.status)))
    it(`${i.id} (${i.status})`, () => {
      assert.ok(i.evidence.length > 0, "a built item needs evidence");
      for (const e of i.evidence) assert.ok(existsSync(path.join(root, e)), `missing ${e}`);
    });
});

describe("v9 copy passes the compliance linter", () => {
  const texts: [string, string][] = [
    ...WORLDS.flatMap((w) => [[`world ${w.id}`, `${w.title} ${w.lead}`] as [string, string], ...w.tools.map((t) => [`tool ${t.href}`, `${t.label} ${t.does}`] as [string, string])]),
    ...IDEAS.map((i) => [`idea ${i.id}`, `${i.name} ${i.pitch} ${i.who}`] as [string, string]),
    ...CHANGES.map((c) => [`change ${c.date}`, `${c.title} ${c.detail}`] as [string, string]),
    ...MODES.map((m) => [`mode ${m.id}`, `${m.label} ${m.does}`] as [string, string]),
    ...EVIDENCE.map((e) => [`evidence ${e.ingredient}`, `${e.question} ${e.finding} ${e.limits}`] as [string, string]),
    ...QUIZ.map((q, i) => [`quiz ${i + 1}`, `${q.q} ${q.options.join(" ")} ${q.why}`] as [string, string]),
    ...MATCH.map((m) => [`match ${m.nutrient}`, `${m.nutrient} ${m.food} ${m.note}`] as [string, string]),
    ...CHALLENGE.map((c) => [`challenge day ${c.day}`, c.task] as [string, string]),
    ...BADGES.map((b) => [`badge ${b.id}`, `${b.label} ${b.earn}`] as [string, string]),
  ];
  for (const [where, text] of texts)
    it(where, () => {
      const r = lint(text);
      assert.ok(r.ok, `${where}: ${r.hits.map((h) => `${h.term} (${h.why})`).join(", ")}`);
    });
});

/** v10: every string exported from src/data/copy/* (interface copy for the care redesign) passes the linter. */
describe("v10 interface copy passes the compliance linter", async () => {
  const dir = path.join(root, "src/data/copy");
  const strings = (v: unknown, at: string, out: [string, string][]) => {
    if (typeof v === "string") out.push([at, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${at}[${i}]`, out));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) strings(x, `${at}.${k}`, out);
    else if (typeof v === "function") {
      // Copy builders (e.g. (n) => `${n} left`) are linted with a sample argument.
      try {
        strings((v as (...a: unknown[]) => unknown)(2, 2, 2), `${at}()`, out);
      } catch {
        /* needs other arguments: covered where it is used */
      }
    }
  };
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".ts")) : [];
  it("has at least the shared care copy", () => assert.ok(files.includes("care.ts")));
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    const texts: [string, string][] = [];
    for (const [k, v] of Object.entries(mod)) strings(v, `${f}:${k}`, texts);
    for (const [where, text] of texts)
      it(where, () => {
        const r = lint(text);
        assert.ok(r.ok, `${where}: ${r.hits.map((h) => `${h.term} (${h.why})`).join(", ")}`);
      });
  }
});
