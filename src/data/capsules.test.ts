import { test } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS } from "./products";
import { capsuleGroups } from "./capsules";
import { lint } from "@/lib/compliance";

test("every bead and powder active is on the label with a dose", () => {
  for (const p of PRODUCTS) {
    for (const g of capsuleGroups(p)) {
      for (const a of g.actives) {
        assert.ok(a.dose, `${p.slug}: ${g.name} lists "${a.name}" but no label line matches it`);
      }
    }
  }
});

test("the six capsules carry no release-timing or skin-tone claims", () => {
  for (const p of PRODUCTS) {
    const text = [p.name, p.tagline, p.forWho, p.difference, ...p.claims, ...p.safety, ...capsuleGroups(p).flatMap((g) => [g.name, g.note, g.roleLabel])].join(" \n ");
    const r = lint(text);
    assert.ok(r.ok, `${p.slug}: ${r.hits.map((h) => `${h.term} (${h.why})`).join(", ")}`);
  }
});

test("site source has no em dashes", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const hits: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx|css)$/.test(f) && readFileSync(p, "utf8").includes(String.fromCharCode(0x2014))) hits.push(p);
    }
  };
  walk("src");
  assert.deepEqual(hits, []);
});
