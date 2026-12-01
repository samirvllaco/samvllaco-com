import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { bump, peek, handleApi } from "../src/api.js";
import { SCHEMA } from "../src/schema.js";

// D1 stand-in on in-memory SQLite: prepare/bind/run/first/all, exec and one-at-a-time batches.
function fakeDB() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)"); // made once per isolate in the real code
  let queue = Promise.resolve();
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    run: async () => ({ meta: { changes: Number(db.prepare(q).run(...args).changes) } }),
    first: async () => db.prepare(q).get(...args) ?? null,
    all: async () => ({ results: db.prepare(q).all(...args) }),
  });
  return {
    raw: db,
    prepare: (q) => stmt(q),
    exec: async (sql) => db.exec([].concat(sql).join("\n")),
    batch: (list) => (queue = queue.then(async () => { const out = []; for (const s of list) out.push(await s.run()); return out; })),
  };
}

test("bump counts atomically under parallel calls and peek reads the count", async () => {
  const env = { DB: fakeDB() };
  const got = await Promise.all(Array.from({ length: 20 }, () => bump(env, "k:1", 60)));
  assert.deepEqual([...got].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.equal(await peek(env, "k:1"), 20);
  assert.equal(await peek(env, "k:none"), 0);
});

test("a counter starts over once its window has passed", async () => {
  const env = { DB: fakeDB() };
  await bump(env, "k:2", 60);
  env.DB.raw.prepare("UPDATE counters SET exp = 0 WHERE k = 'k:2'").run();
  assert.equal(await peek(env, "k:2"), 0);
  assert.equal(await bump(env, "k:2", 60), 1);
});

test("unsubscribe: a plain visit only asks, the button and one-click POST unsubscribe", async () => {
  const env = { DB: fakeDB(), CACHE: { get: async () => null, put: async () => {} } };
  await env.DB.exec(SCHEMA);
  const t = "A".repeat(24);
  env.DB.raw.prepare("INSERT INTO drip (id, email, report_id, token, step, next_at, created_ms) VALUES ('d1', 'a@b.co', 'r1', ?, 0, 0, 0)").run(t);
  const url = `https://samvllaco.com/api/slop-score/unsubscribe?t=${t}`;
  const unsub = () => env.DB.raw.prepare("SELECT unsub FROM drip WHERE id = 'd1'").get().unsub;
  const page = await (await handleApi({ request: new Request(url), env })).text();
  assert.match(page, /<button/);
  assert.equal(unsub(), 0);
  const form = await handleApi({ request: new Request(url, { method: "POST", body: new URLSearchParams({ confirm: "1" }) }), env });
  assert.match(await form.text(), /You're unsubscribed/);
  assert.equal(unsub(), 1);
  env.DB.raw.prepare("UPDATE drip SET unsub = 0").run();
  const one = await handleApi({ request: new Request(url, { method: "POST", body: new URLSearchParams({ "List-Unsubscribe": "One-Click" }) }), env });
  assert.deepEqual(await one.json(), { ok: true });
  assert.equal(unsub(), 1);
});
