// Run: npm test. Guards the comingSoon switch: a product that has not launched
// must never leak a price, a link or a "use it now" claim into the assistant.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PRODUCTS, buildSystemPrompt, isComingSoon, productPrompts } from "./knowledge.ts";

const soon = PRODUCTS.filter((p) => p.comingSoon);
const live = PRODUCTS.filter((p) => !p.comingSoon);

for (const focus of [undefined, ...PRODUCTS]) {
  test(`system prompt, focus: ${focus?.name ?? "all"}`, () => {
    const prompt = buildSystemPrompt(focus);
    for (const p of soon) {
      assert.ok(prompt.includes(`## ${p.name} — ${p.category} — coming soon`));
      assert.ok(!prompt.includes(p.url), `${p.name} link leaked`);
      for (const line of [...p.facts, ...p.pricing]) assert.ok(!prompt.includes(line), `${p.name} leaked: ${line}`);
    }
    for (const p of live) {
      assert.ok(prompt.includes(`## ${p.name} (${p.url})`));
      for (const line of [...p.facts, ...p.pricing]) assert.ok(prompt.includes(line));
    }
  });
}

test("suggested questions follow the switch", () => {
  for (const p of soon) assert.ok(!productPrompts(p).some((q) => p.prompts.includes(q)));
  for (const p of live) assert.deepEqual(productPrompts(p), p.prompts);
});

test("isComingSoon", () => {
  for (const p of PRODUCTS) assert.equal(isComingSoon(p.id), Boolean(p.comingSoon));
  assert.equal(isComingSoon("nope"), false);
});
