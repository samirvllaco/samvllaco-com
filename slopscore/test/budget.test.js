import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { costOf, take, settle, spent, BUDGET } from "../src/budget.js";

// D1 stand-in on a real in-memory SQLite, so the guard's actual SQL (the conditional update and changes()) is tested.
function fakeDB() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE spend (k TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0)");
  let queue = Promise.resolve();
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    run: async () => ({ meta: { changes: Number(db.prepare(q).run(...args).changes) } }),
    all: async () => ({ results: db.prepare(q).all(...args) }),
  });
  return {
    prepare: (q) => stmt(q),
    // D1 runs one batch at a time, as one transaction; the queue does the same here.
    batch: (list) => (queue = queue.then(async () => { db.exec("BEGIN"); try { const out = []; for (const s of list) out.push(await s.run()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; } })),
  };
}

test("costOf prices Haiku and Sonnet from usage, unknown models high", () => {
  assert.equal(costOf("claude-haiku-5-5", { input_tokens: 1e6, output_tokens: 1e6 }), 0.6);
  assert.equal(costOf("claude-sonnet-5-5", { input_tokens: 1e6, output_tokens: 1e6, cache_read_input_tokens: 1e6 }), 12.1);
  assert.equal(costOf("claude-sonnet-5-5-20261101", { output_tokens: 1e6 }), 10);
  assert.equal(costOf("mystery", { output_tokens: 1e6 }), 20);
});

test("take books the estimate, settle swaps it for the real cost", async () => {
  const env = { DB: fakeDB() };
  assert.equal(await take(env, 0.15), true);
  await settle(env, 0.15, "claude-sonnet-5-5", { input_tokens: 10000, output_tokens: 2000 });
  const s = await spent(env);
  assert.ok(Math.abs(s.total - 0.04) < 1e-9 && Math.abs(s.day - 0.04) < 1e-9);
});

test("take refuses once the day or the total would pass its limit, and with no DB", async () => {
  const env = { DB: fakeDB(), AI_BUDGET_DAY_USD: "0.2" };
  assert.equal(await take(env, 0.15), true);
  assert.equal(await take(env, 0.15), false);
  assert.equal(await take({ DB: fakeDB(), AI_BUDGET_USD: "0.1" }, 0.15), false);
  assert.equal(await take({}, 0.001), false);
  assert.ok(BUDGET.total < 200);
});

test("parallel takes never pass the day limit together", async () => {
  const env = { DB: fakeDB(), AI_BUDGET_DAY_USD: "0.5" };
  const ok = (await Promise.all(Array.from({ length: 10 }, () => take(env, 0.15)))).filter(Boolean).length;
  assert.equal(ok, 3);
  const s = await spent(env);
  assert.ok(Math.abs(s.day - 0.45) < 1e-9 && Math.abs(s.total - 0.45) < 1e-9);
});
