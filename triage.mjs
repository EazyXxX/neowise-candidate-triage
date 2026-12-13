import { classify } from "./mock-ai.mjs";

const topics = new Set(["delivery", "pricing", "other"]);
const manualReview = { status: "manual_review", topic: null, draft: null };

export async function triage(body) {
  let input;
  try {
    input = JSON.parse(body);
  } catch {
    return { status: "invalid_input" };
  }
  if (typeof input?.text !== "string" || !input.text.trim()) {
    return { status: "invalid_input" };
  }

  let result;
  try {
    const signal = AbortSignal.timeout(300);
    result = JSON.parse(await classify(input.text.trim(), { signal }));
  } catch {
    return manualReview;
  }
  if (!topics.has(result?.topic) || typeof result.draft !== "string" || !result.draft.trim()) {
    return manualReview;
  }
  // Явно выбираем поля, чтобы ответ модели не мог перезаписать статус ready.
  return {
    status: "ready",
    topic: result.topic,
    draft: result.draft.trim(),
  };
}
