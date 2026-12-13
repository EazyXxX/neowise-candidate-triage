import assert from "node:assert/strict";
import { test } from "node:test";
import { triage } from "./triage.mjs";

test("rejects malformed JSON and missing, non-string or blank text", async () => {
  for (const body of ["{", "", "null", "[]", "{}", '{"text":5}', '{"text":""}', '{"text":"   "}']) {
    assert.deepEqual(await triage(body), { status: "invalid_input" }, body);
  }
});

test("returns the topic and a non-empty draft", async () => {
  for (const [text, topic] of [["Доставка", "delivery"], ["Какая цена?", "pricing"], ["Привет", "other"]]) {
    const result = await triage(JSON.stringify({ text }));
    assert.equal(result.status, "ready");
    assert.equal(result.topic, topic);
    assert.equal(typeof result.draft, "string");
    assert.ok(result.draft.trim());
  }
});

for (const marker of ["timeout", "error", "bad-json", "bad-topic", "empty-draft"]) {
  // Лимит теста оставляет запас сверх 300 мс, но меньше задержки имитатора (1200 мс).
  test(`routes [${marker}] to manual review without a draft`, { timeout: 950 }, async () => {
    const result = await triage(JSON.stringify({ text: `[${marker}]` }));
    assert.deepEqual(result, { status: "manual_review", topic: null, draft: null });
  });
}
