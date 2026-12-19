import test from "node:test";
import assert from "node:assert/strict";
import { SYSTEM, cleanMessages, sseToText } from "../src/ask.js";

test("system prompt carries the product prices, the pages, and no service price", () => {
  // Owner, 19 Dec 2026: no design service price is published, so the chat must not have one to quote. The three
  // product prices stay, because a visitor can buy those on the spot.
  for (const s of ["$12.99", "$49 is a 30-min Loom", "/book/", "/free-audit/", "573 clients"]) assert.ok(SYSTEM.includes(s), s);
  assert.ok(SYSTEM.includes("NEVER state, estimate, guess or imply a price"), "the no-price instruction");
  for (const s of ["/pricing/", "trial week", "Trial week", "Monthly plan", "per week", "a month for", "design membership"]) {
    assert.ok(!SYSTEM.includes(s), `no ${s}`);
  }
  assert.ok(!SYSTEM.includes("—"));
});

test("messages are trimmed, capped and must end with the visitor", () => {
  assert.equal(cleanMessages([]), null);
  assert.equal(cleanMessages([{ role: "user", content: "  " }]), null);
  assert.equal(cleanMessages([{ role: "user", content: "a" }, { role: "assistant", content: "b" }]), null);
  const m = cleanMessages([{ role: "assistant", content: "hi" }, { role: "system", content: "x".repeat(2000) }]);
  assert.deepEqual(m.map((x) => x.role), ["user"]);
  assert.equal(m[0].content.length, 800);
});

test("stream keeps only answer text and drops em dashes", async () => {
  const ev = (t) => `data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: t } })}\n\n`;
  const raw = new TextEncoder().encode(`event: message_start\ndata: {"type":"message_start"}\n\n${ev("A — b")}${ev(".")}`);
  const src = new ReadableStream({ start(c) { c.enqueue(raw.slice(0, 50)); c.enqueue(raw.slice(50)); c.close(); } });
  let done = "";
  const out = await new Response(src.pipeThrough(sseToText((t) => (done = t)))).text();
  assert.equal(out, "A, b.");
  assert.equal(done, "A, b.");
});
