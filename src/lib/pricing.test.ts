import { test } from "node:test";
import assert from "node:assert/strict";
import { FREE_SHIPPING_AT } from "@/data/products";
import { ROUTINES, routinePrice } from "@/data/routines";
import { DELIVERY_FEE, quote, routineSaving } from "./pricing";
import type { CartLine } from "./store";

const line = (slug: string, extra: Partial<CartLine> = {}): CartLine => ({ slug, option: "standard", qty: 1, subscribe: false, ...extra });

test("free delivery starts at ₹2,999: one bottle pays delivery, a second ships free", () => {
  assert.equal(FREE_SHIPPING_AT, 2999);
  assert.equal(quote([line("massbuild")], null).deliveryFee, DELIVERY_FEE);
  assert.equal(quote([line("massbuild"), line("hair-root")], null).deliveryFee, 0);
});

test("a complete routine is 10% off the pair, and the cart total matches the routine price", () => {
  for (const r of ROUTINES) {
    const q = quote(r.slugs.map((s) => line(s)), null);
    const { price, saves } = routinePrice(r);
    assert.equal(q.savings.routine, saves, r.id);
    assert.equal(q.total, price, `${r.id}: total ${q.total} vs routine price ${price}`);
  }
});

test("half a routine, or two different halves, earn no routine saving", () => {
  assert.equal(routineSaving([line("massbuild")]), 0);
  assert.equal(routineSaving([line("massbuild"), line("hair-root")]), 0);
});

test("monthly lines never stack with the routine saving", () => {
  const q = quote([line("massbuild", { subscribe: true }), line("super-men-cleartone")], null);
  assert.equal(q.savings.routine, 0);
  assert.ok(q.savings.monthly > 0);
});

test("two pairs earn two savings", () => {
  const r = ROUTINES[0];
  assert.equal(routineSaving(r.slugs.map((s) => line(s, { qty: 2 }))), routinePrice(r).saves * 2);
});

test("a code only applies when it beats the routine saving it would replace", () => {
  const r = ROUTINES[1];
  const pair = r.slugs.map((s) => line(s));
  const withCode = quote(pair, "FIRSTLABEL");
  // FIRSTLABEL is 10% of the whole cart; on a pair alone it ties, so the routine stays and the code does not stack.
  assert.equal(withCode.discount + withCode.savings.routine, routinePrice(r).saves);
  const bigger = quote([...pair, line("massbuild")], "FIRSTLABEL");
  assert.ok(bigger.discount > 0 && bigger.savings.routine === 0, "on a bigger cart the 10% code wins and replaces the routine saving");
});
