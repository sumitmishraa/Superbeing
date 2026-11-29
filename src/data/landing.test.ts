import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LANDINGS, keyDoses, landingCopy } from "./landing";
import { PRODUCT_BY_SLUG } from "./products";
import { ROUTINES, routineFor } from "./routines";
import { lint } from "@/lib/compliance";

const EM_DASH = String.fromCharCode(0x2014);

test("six landing pages, unique slugs, each pointing at a live product", () => {
  assert.equal(LANDINGS.length, 6);
  assert.equal(new Set(LANDINGS.map((l) => l.slug)).size, LANDINGS.length);
  for (const l of LANDINGS) {
    const p = PRODUCT_BY_SLUG[l.product];
    assert.ok(p && p.status === "live", `${l.slug}: unknown or not-live product "${l.product}"`);
    assert.ok(l.problem.length >= 2 && l.problem.length <= 3, `${l.slug}: problem needs 2 to 3 paragraphs`);
    assert.ok(l.objections.length >= 3 && l.objections.length <= 4, `${l.slug}: objections needs 3 to 4 items`);
    if (l.cta === "routine") assert.ok(routineFor(l.product), `${l.slug}: cta is routine but ${l.product} has no routine`);
  }
});

test("all landing copy passes the compliance lint", () => {
  for (const l of LANDINGS) {
    for (const s of [l.angle, l.persona, ...landingCopy(l)]) {
      const r = lint(s);
      assert.ok(r.ok, `${l.slug}: "${s}" -> ${r.hits.map((h) => `${h.term} (${h.why})`).join(", ")}`);
    }
  }
});

test("landing copy has no em dash", () => {
  for (const l of LANDINGS) for (const s of [l.angle, l.persona, ...landingCopy(l)]) assert.ok(!s.includes(EM_DASH), `${l.slug}: em dash in "${s}"`);
});

test("ClearTone copy never mentions tone, fair, lighten or brighten (outside the product name)", () => {
  for (const l of LANDINGS.filter((x) => x.product === "super-men-cleartone")) {
    const text = landingCopy(l).join(" ").replace(/ClearTone/g, "");
    assert.doesNotMatch(text, /\b(tone|toned|fair\w*|lighten\w*|brighten\w*)\b/i);
  }
});

test("no results, timelines or release-timing language beyond the lint", () => {
  const banned = /\b(results?|within \d+ (days|weeks)|in \d+ (days|weeks)|weeks? to see|release[sd]? over|timed|sustained release|\d+\s?%\s?(of|more|less))\b/i;
  for (const l of LANDINGS) for (const s of landingCopy(l)) assert.doesNotMatch(s, banned, `${l.slug}: "${s}"`);
});

test("every key active is a label line with a printed dose", () => {
  for (const l of LANDINGS) {
    const p = PRODUCT_BY_SLUG[l.product];
    const doses = keyDoses(l, p);
    assert.equal(doses.length, l.keyActives.length, `${l.slug}: key actives not on the label: ${l.keyActives.filter((k) => !doses.some((d) => d.name === k)).join(", ")}`);
  }
});

test("routine taglines pass the lint", () => {
  for (const r of ROUTINES) assert.ok(lint(`${r.name}. ${r.tagline}`).ok, r.id);
});

test("landing and routine UI source passes the lint and has no em dash", () => {
  for (const dir of ["src/features/landing", "src/features/routines", "src/app/lp", "src/app/routines"]) {
    const walk = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []));
    let files: string[] = [];
    try {
      files = walk(dir);
    } catch {
      continue;
    }
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      assert.ok(!src.includes(EM_DASH), `${f}: em dash`);
      // Visible copy only: JSX text and capitalised string literals (class names like "fixed" are not copy).
      const copy = [
        ...[...src.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)].map((m) => m[1]),
        ...[...src.matchAll(/["`]([A-Z][^"`]{3,})["`]/g)].map((m) => m[1]),
      ].join("\n");
      const r = lint(copy);
      assert.ok(r.ok, `${f}: ${r.hits.map((h) => `${h.term} (${h.why})`).join(", ")}`);
    }
  }
});
