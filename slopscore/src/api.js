// Slop Score API on Cloudflare Pages Functions. Routed from functions/api/slop-score/[[path]].js.
// Bindings: SCANNER (service binding to the samvllaco-scanner Worker, which holds Browser Rendering; or BROWSER directly), DB (D1 "slop_score"), CACHE (KV).
// Secrets: ANTHROPIC_API_KEY, TURNSTILE_SECRET_KEY, RESEND_API_KEY and BREVO_API_KEY (report and follow-up emails; Brevo when Resend is full), WHOP_API_KEY, WHOP_WEBHOOK_SECRET, ADMIN_TOKEN, ANALYTICS_READ_TOKEN (read-only analytics summary, 24+ characters).
// Variables: TURNSTILE_SITE_KEY, STRIPE_REPORT_LINK ($5 report Payment Link; secret STRIPE_WEBHOOK_SECRET), WHOP_ACCOUNT_ID, WHOP_REPORT_PLAN_ID (optional: WHOP_API_BASE, SLOP_MODEL).
import { SLOP } from "../config.js";
import { checkUrl } from "./url.js";
import { deterministic, finalize } from "./scoring.js";
import { render, ScanError } from "./scan.js";
import { review } from "./ai.js";
import { createCheckout, verifyWebhook, paymentOf } from "./whop.js";
import { SCHEMA } from "./schema.js";
import { view } from "./view.js";
import { ASK, SYSTEM, cleanMessages, sseToText, peekText } from "./ask.js";
import { EST, take, settle, hasBudget, costOf, BUDGET } from "./budget.js";
import { mailReady, runDrip, sendReportNow, sendToSam } from "./mail.js";
import { verifyStripe, paidSession, sessionForm } from "./stripe.js";

let schemaReady = false;
// Failed scans are written down (owner, 26 Nov 2026) so the cause is visible later: stage, error code, a short detail and
// the scanned site's host. No IPs, no emails. Query in D1: SELECT * FROM scan_errors ORDER BY created_at DESC LIMIT 20.
async function logFail(env, stage, code, detail, url) {
  try {
    let host = ""; try { host = new URL(url).host; } catch { /* bad url */ }
    await ensureSchema(env);
    await env.DB.prepare("INSERT INTO scan_errors (id, stage, code, detail, host, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(newId(), stage, code, String(detail || "").slice(0, 160), host, new Date().toISOString()).run();
  } catch { /* logging never breaks a scan */ }
}
// An events table made before 6 Dec 2026 has no path or ref column: add them once (a second run only errors, which is ignored).
async function ensureSchema(env) {
  if (schemaReady || !env.DB) return;
  await env.DB.exec(SCHEMA);
  for (const col of ["path", "ref"]) { try { await env.DB.prepare(`ALTER TABLE events ADD COLUMN ${col} TEXT`).run(); } catch { /* column exists */ } }
  try { await env.DB.prepare("CREATE INDEX IF NOT EXISTS events_type_created ON events (type, created_at)").run(); } catch { /* index exists */ }
  schemaReady = true;
}

const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...extra } });
// App errors use 4xx: Cloudflare replaces a 502 or 503 body from a Function with its own "error code" page.
const fail = (code, status = 400) => json({ error: code }, status);
const ID_CHARS = "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
const newId = (n = 10) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ID_CHARS[b % ID_CHARS.length]).join("");
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const ipOf = (req) => req.headers.get("cf-connecting-ip") || "0.0.0.0";
const CONVERSION_TYPES = ["site_page_viewed","service_viewed","pricing_viewed","case_study_opened","offer_selected","booking_started","booking_submitted","contact_submitted","free_review_requested","product_opened"];
const EVENT_TYPES = [...CONVERSION_TYPES, "unlock_click", "review_click", "sprint_click", "share_click", "eaa_click", "book_click", "email_unlock"];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,24}$/i;

export const ready = (env) => Boolean((env.BROWSER || env.SCANNER) && env.DB && env.CACHE && env.ANTHROPIC_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY);
const payments = (env) => Boolean(env.WHOP_API_KEY && env.WHOP_ACCOUNT_ID && env.WHOP_REPORT_PLAN_ID && env.DB);
const payLink = (env) => (env.STRIPE_REPORT_LINK && env.STRIPE_WEBHOOK_SECRET && env.DB ? env.STRIPE_REPORT_LINK : null);
// In-page Stripe checkout: the public key the page mounts with, or null when it is not set up (the Payment Link stays).
const embedKey = (env) => (env.STRIPE_SECRET_KEY && env.STRIPE_PUBLISHABLE_KEY && env.STRIPE_WEBHOOK_SECRET && env.DB ? env.STRIPE_PUBLISHABLE_KEY : null);

// Returns null when the visitor passed, or Turnstile's error codes (safe to show: they name no secret).
async function turnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return ["missing-secret"];
  if (!token) return ["missing-input-response"];
  const f = new FormData();
  f.append("secret", env.TURNSTILE_SECRET_KEY);
  f.append("response", token);
  if (ip) f.append("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f });
  const j = await r.json().catch(() => ({}));
  if (j.success) return null;
  const codes = (j["error-codes"] || ["unknown"]).slice(0, 4);
  console.error(JSON.stringify({ turnstile: codes }));
  return codes;
}
const tsFail = (codes) => json({ error: "turnstile", codes }, 403);

// Rate counters live in D1: one upsert adds one and returns the new count atomically, so parallel requests never lose a
// count or fail (KV allows one write a second per key). Without a DB they fall back to KV. A counter starts over once its
// time window (ttl seconds) has passed.
let countersReady = false;
async function counters(env) {
  if (countersReady) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)").run();
  countersReady = true;
}
async function bump(env, key, ttl) {
  if (env.DB) {
    await counters(env);
    const now = Date.now();
    const r = await env.DB.prepare("INSERT INTO counters (k, n, exp) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN exp < ? THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ? THEN excluded.exp ELSE exp END RETURNING n")
      .bind(key, now + ttl * 1000, now, now).first();
    if (Math.random() < 0.01) await env.DB.prepare("DELETE FROM counters WHERE exp < ?").bind(now).run(); // old windows
    return Number(r && r.n) || 1;
  }
  const n = Number((await env.CACHE.get(key)) || 0) + 1;
  try { await env.CACHE.put(key, String(n), { expirationTtl: ttl }); } catch (e) { console.error(JSON.stringify({ bump: key, err: String(e.message).slice(0, 80) })); }
  return n;
}
async function peek(env, key) {
  if (env.DB) {
    await counters(env);
    const r = await env.DB.prepare("SELECT n FROM counters WHERE k = ? AND exp >= ?").bind(key, Date.now()).first();
    return Number(r && r.n) || 0;
  }
  return Number((await env.CACHE.get(key)) || 0);
}
// Only finished scans count toward a visitor's limit; tries are capped separately so failing scans can't run forever.
async function limited(env, ip) {
  const now = new Date(), hour = now.toISOString().slice(0, 13), day = now.toISOString().slice(0, 10);
  const [h, d, g, t] = await Promise.all([peek(env, `sc:h:${ip}:${hour}`), peek(env, `sc:d:${ip}:${day}`), peek(env, `cap:${day}`), peek(env, `sc:t:${ip}:${day}`)]);
  if (Number(g || 0) >= SLOP.dailyCap) return "cap";
  if (Number(t || 0) >= SLOP.triesPerDay) return "rate_day";
  if (Number(d || 0) >= SLOP.perDay) return "rate_day";
  if (Number(h || 0) >= SLOP.perHour) return "rate_hour";
  return null;
}
async function count(env, ip) {
  const now = new Date(), hour = now.toISOString().slice(0, 13), day = now.toISOString().slice(0, 10);
  await Promise.all([bump(env, `sc:h:${ip}:${hour}`, 3700), bump(env, `sc:d:${ip}:${day}`, 90000), bump(env, `cap:${day}`, 90000)]);
}

let stage = ""; // last step a scan reached, reported with "server" errors so failures can be traced

// A scan answers with JSON for anything decided up front (bad URL, limits, a cached report). A real scan streams
// NDJSON so the page can show the visitor's site while the review runs: {t:"shot"} after the page renders,
// {t:"step"} as it moves on, then {t:"done", report} or {t:"error", error}.
async function scan(ctx) {
  const { request, env } = ctx;
  stage = "start";
  if (!ready(env)) return fail("setup", 409);
  const body = await request.json().catch(() => ({}));
  const ip = ipOf(request);
  const owner = admin(request, env); // Sam testing with ADMIN_TOKEN: no captcha, no visitor limits (the $ guard still applies)
  if (!owner) { const bad = await turnstile(env, body.token, ip); if (bad) return tsFail(bad); }
  const u = checkUrl(body.url);
  // Every address typed into the Slop Score is kept, valid or not, with the email if one was given (owner, 30 Nov
  // 2026: "track each query someone writes on the AI slop free tool and get their emails").
  try { await ensureSchema(env); await env.DB.prepare("INSERT INTO scan_tries (id, input, ok, email, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId(), clip(body.url, 300), u.ok ? 1 : 0, EMAIL.test(String(body.email || "")) ? clip(body.email, 200).toLowerCase() : null, new Date().toISOString()).run(); } catch { /* never blocks the scan */ }
  if (!u.ok) return fail(u.reason);
  // Email is optional for free scans; rate limits and Turnstile still apply.
  if (body.email && !EMAIL.test(String(body.email))) return fail("email");
  const hash = await sha(u.url);
  const cached = await env.CACHE.get(`u2:${hash}`);
  if (cached) {
    const r = await env.DB.prepare("SELECT * FROM reports WHERE id = ?").bind(cached).first();
    if (r) { if (EMAIL.test(String(body.email || ""))) await saveLead(env, ctx, body.email, body.consent, r.id, u.url); return json(view(r)); }
  }
  const lim = owner ? null : await limited(env, ip);
  if (lim) return fail(lim, 429);
  if (!(await take(env, EST.scan))) return fail("cap", 429); // free credit guard
  await bump(env, `sc:t:${ip}:${new Date().toISOString().slice(0, 10)}`, 90000);
  const streaming = body.stream === true;
  const withMail = EMAIL.test(String(body.email || ""));
  const keep = async (out) => { if (withMail && out && out.id) await saveLead(env, ctx, body.email, body.consent, out.id, u.url).catch(() => {}); };
  if (!streaming) {
    const out = await run(env, u, hash, ip, owner, () => {});
    await keep(out);
    return out.error ? json(out, 422) : json(out);
  }
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter(), enc = new TextEncoder();
  const send = (o) => w.write(enc.encode(`${JSON.stringify(o)}\n`)).catch(() => {});
  const job = (async () => {
    try {
      const out = await run(env, u, hash, ip, owner, send);
      await keep(out);
      await send(out.error ? { t: "error", ...out } : { t: "done", report: out, mailed: withMail });
    } catch (e) {
      console.error(JSON.stringify({ path: "scan", stage, err: String(e && e.message).slice(0, 120) }));
      await logFail(env, stage, "server", e && e.message, u.url);
      await send({ t: "error", error: "server", stage });
    }
    await w.close().catch(() => {});
  })();
  if (ctx.waitUntil) ctx.waitUntil(job);
  return new Response(readable, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}

// The scan itself: render, measure, review, save. Returns the report view or { error }.
async function run(env, u, hash, ip, owner, send) {
  stage = "render";
  await send({ t: "step", i: 0 });
  let page;
  try { page = await render(env, u.url); } catch (e) { await settle(env, EST.scan, SLOP.model, {}); const code = e instanceof ScanError ? e.code : "load"; await logFail(env, "render", code, e && (e.detail || e.message), u.url); return { error: code }; }
  if (page.shots && page.shots[0]) await send({ t: "shot", img: `data:image/jpeg;base64,${page.shots[0]}`, full: page.shots[1] ? `data:image/jpeg;base64,${page.shots[1]}` : null, mobile: page.shots[2] ? `data:image/jpeg;base64,${page.shots[2]}` : null });
  stage = "score";
  await send({ t: "step", i: 1 });
  const id = newId();
  const det = deterministic(page.metrics, page.axe);
  await send({ t: "step", i: 2, axe: page.axe.length });
  stage = "review";
  await send({ t: "step", i: 3 });
  let ai;
  try { ai = await review(env, { shots: page.shots, metrics: page.metrics, det, axe: page.axe, url: u.url }); } catch (e) {
    const err = String(e.message).slice(0, 120);
    console.error(JSON.stringify({ id, err }));
    // Book what the tries really used; a request the API rejected outright used nothing.
    if (e.usage !== null) await settle(env, EST.scan, SLOP.model, e.usage || {});
    await logFail(env, "review", "review", err, u.url);
    return { error: "review", detail: owner ? err : undefined };
  }
  stage = "save";
  await send({ t: "step", i: 4 });
  await settle(env, EST.scan, ai.model, ai.usage);
  const fin = finalize(det, { adjustments: ai.adjustments, originality: ai.originality });
  const oe = fin.categories.find((c) => c.k === "originality");
  if (oe && ai.originality_evidence) oe.evidence = ai.originality_evidence;
  const metrics = { ...page.metrics, copy: undefined, axeOk: page.axeOk, axeRules: page.axe.length, axeElements: page.axe.reduce((s, v) => s + (v.nodes || 0), 0), axeCritical: page.axe.some((v) => v.impact === "critical") };
  await env.DB.prepare("INSERT INTO reports (id, url, url_hash, score, label, verdict, categories, issues, metrics, unlocked, model, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)")
    .bind(id, u.url, hash, fin.score, fin.label, ai.verdict || "", JSON.stringify(fin.categories), JSON.stringify(ai.issues || []), JSON.stringify(metrics), ai.model, new Date().toISOString()).run();
  if (page.thumb) await env.DB.prepare("INSERT OR REPLACE INTO shots (report_id, img, created_at) VALUES (?, ?, ?)").bind(id, page.thumb, new Date().toISOString()).run().catch(() => {});
  await env.CACHE.put(`u2:${hash}`, id, { expirationTtl: SLOP.cacheHours * 3600 });
  await count(env, ip); // a finished scan is what counts
  const r = await env.DB.prepare("SELECT * FROM reports WHERE id = ?").bind(id).first();
  return view(r);
}

async function report(env, id) {
  if (!env.DB) return fail("setup", 409);
  if (!/^[A-Za-z0-9]{10}$/.test(id)) return fail("not_found", 404);
  const r = await env.DB.prepare("SELECT * FROM reports WHERE id = ?").bind(id).first();
  if (!r) return fail("not_found", 404);
  const s = await env.DB.prepare("SELECT 1 AS n FROM shots WHERE report_id = ?").bind(id).first().catch(() => null);
  return json({ ...view(r), shot: s ? `/api/slop-score/shot/${id}` : null });
}

// The visitor's own first screen for their result page; public like the report itself, cached for good.
async function shotImg(env, id) {
  if (!env.DB || !/^[A-Za-z0-9]{10}$/.test(id)) return fail("not_found", 404);
  const s = await env.DB.prepare("SELECT img FROM shots WHERE report_id = ?").bind(id).first().catch(() => null);
  if (!s) return fail("not_found", 404);
  const bin = atob(s.img), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Response(bytes, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}

// Free email: sends the score and top fixes by email and (with consent) starts the follow-ups. The full report is the $5 unlock.
async function lead(ctx) {
  const { request, env } = ctx;
  if (!env.DB) return fail("setup", 409);
  const b = await request.json().catch(() => ({}));
  if (!EMAIL.test(String(b.email || ""))) return fail("email");
  const ip = ipOf(request);
  if (env.TURNSTILE_SECRET_KEY && !admin(request, env)) { const bad = await turnstile(env, b.token, ip); if (bad) return tsFail(bad); }
  if ((await bump(env, `ld:${ip}:${new Date().toISOString().slice(0, 13)}`, 3700)) > 10) return fail("rate_hour", 429);
  const out = await saveLead(env, ctx, b.email, b.consent, b.id, b.url);
  if (!out.report) return json({ ok: true });
  return json({ ok: true, emailing: mailReady(env) });
}

// Keeps a lead and, with a report, starts its emails. Used by the email box on a report and by a scan that came with an
// email (owner, 28 Nov 2026: the scan asks for the email first, so the score goes out the moment it is ready).
async function saveLead(env, ctx, rawEmail, rawConsent, id, url) {
  const email = String(rawEmail).toLowerCase().slice(0, 320), consent = rawConsent ? 1 : 0;
  const report = /^[A-Za-z0-9]{10}$/.test(id || "") ? await env.DB.prepare("SELECT * FROM reports WHERE id = ?").bind(id).first() : null;
  const writes = [env.DB.prepare("INSERT INTO leads (id, email, report_id, url, consent_marketing, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(newId(), email, report ? report.id : null, String((report && report.url) || url || "").slice(0, 2048), consent, new Date().toISOString())];
  // An address that unsubscribed once never gets the follow-ups again, from any report.
  const optedOut = report ? await env.DB.prepare("SELECT 1 FROM drip WHERE email = ? AND unsub = 1 LIMIT 1").bind(email).first() : null;
  if (report && !optedOut) {
    const now = Date.now(), domain = new URL(report.url).hostname.replace(/^www\./, "");
    writes.push(
      env.DB.prepare("INSERT INTO drip (id, email, report_id, domain, score, consent, token, step, next_at, created_ms) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?) ON CONFLICT(email, report_id) DO UPDATE SET consent = MAX(consent, excluded.consent)")
        .bind(newId(), email, report.id, domain, report.score, consent, newId(24), now, now),
    );
  }
  await env.DB.batch(writes);
  if (report && !optedOut && ctx.waitUntil) ctx.waitUntil(runDrip(env).catch(() => {}));
  return { report };
}

// In-page checkout for one locked report: an embedded Checkout Session, its client secret back to the page.
// 20 a visitor an hour, so nobody can mint sessions in bulk.
async function stripeSession(ctx) {
  const { request, env } = ctx;
  if (!embedKey(env)) return fail("setup", 409);
  if ((await bump(env, `ss:stripe:${await sha(ipOf(request))}`, 3600)) > 20) return fail("limited", 429);
  const b = await request.json().catch(() => ({}));
  const id = String(b.id || "");
  if (!/^[A-Za-z0-9]{10}$/.test(id)) return fail("invalid");
  const row = await env.DB.prepare("SELECT id, unlocked FROM reports WHERE id = ?").bind(id).first();
  if (!row) return fail("not_found", 404);
  if (row.unlocked) return json({ unlocked: true });
  const email = EMAIL.test(String(b.email || "")) ? String(b.email).toLowerCase() : null;
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" }, body: sessionForm(id, SLOP.reportPrice, email) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.client_secret) { console.error(JSON.stringify({ stripeSession: r.status, err: String((j.error && j.error.message) || "").slice(0, 120) })); return fail("stripe", 422); }
  return json({ clientSecret: j.client_secret });
}

// Stripe: a paid $5 Payment Link session unlocks its report and emails the full report to the buyer.
async function stripeHook(ctx) {
  const { request, env } = ctx;
  if (!env.DB) return fail("setup", 409);
  const body = await request.text();
  if (!(await verifyStripe(env.STRIPE_WEBHOOK_SECRET, request.headers.get("stripe-signature"), body))) return fail("signature", 401);
  let e; try { e = JSON.parse(body); } catch { return fail("invalid"); }
  const p = paidSession(e);
  if (!p) return json({ ok: true, ignored: e.type });
  const writes = [env.DB.prepare("INSERT OR IGNORE INTO purchases (id, report_id, whop_payment_id, email, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId(), p.reportId, p.id, p.email || null, new Date().toISOString())];
  const report = p.reportId ? await env.DB.prepare("SELECT id, url, score FROM reports WHERE id = ?").bind(p.reportId).first() : null;
  if (report) {
    writes.push(env.DB.prepare("UPDATE reports SET unlocked = 1 WHERE id = ?").bind(report.id));
    if (p.email) {
      const now = Date.now(), domain = new URL(report.url).hostname.replace(/^www\./, "");
      // The full report goes out now; the row then waits for the day-2 follow-up (sent only with consent).
      writes.push(env.DB.prepare("INSERT INTO drip (id, email, report_id, domain, score, consent, token, step, next_at, created_ms) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT(email, report_id) DO UPDATE SET consent = MAX(consent, excluded.consent)")
        .bind(newId(), p.email, report.id, domain, report.score, p.consent ? 1 : 0, newId(24), now + 2 * 86400000, now));
    }
  }
  const done = await env.DB.batch(writes);
  const fresh = !!(done[0] && done[0].meta && done[0].meta.changes); // Stripe retries a webhook; the purchase row is the once-only key
  if (fresh && report && p.email && ctx.waitUntil) ctx.waitUntil(sendReportNow(env, p.email, report.id).catch((x) => console.error(JSON.stringify({ paidmail: String(x.message).slice(0, 120) }))));
  return json({ ok: true });
}

// One click stops every email to that address. GET from the link, POST from mail apps (List-Unsubscribe-Post).
// The link in an email opens a page with one Unsubscribe button: a plain visit changes nothing, so mail security
// scanners that open every link can't unsubscribe people. Mail apps' one-click POST (List-Unsubscribe-Post) and the
// button's POST both unsubscribe.
async function unsubscribe(request, env) {
  const t = new URL(request.url).searchParams.get("t") || "";
  const valid = /^[A-Za-z0-9]{24}$/.test(t);
  const page = (body) => new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe | Sam Vllaco</title><body style="margin:0;padding:48px 24px;background:#121214;color:#f5f5f7;font:17px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif"><main style="max-width:560px;margin:0 auto">${body}<p><a style="color:#8ab4ff" href="/">Back to samvllaco.com</a></p></main>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  const broken = "<p>That link didn't work. Reply to any of my emails and I'll take you off the list myself.</p>";
  if (request.method === "GET") {
    if (!valid) return page(broken);
    return page(`<p>Stop the emails about your Slop Score report?</p><form method="post" action="?t=${t}"><input type="hidden" name="confirm" value="1"><button type="submit" style="min-height:44px;padding:0 20px;border:0;border-radius:4px;background:#2f6bff;color:#fff;font:inherit;font-weight:500;cursor:pointer">Unsubscribe</button></form>`);
  }
  let ok = false;
  if (valid) {
    const row = await env.DB.prepare("SELECT email FROM drip WHERE token = ?").bind(t).first();
    if (row) { await env.DB.prepare("UPDATE drip SET unsub = 1 WHERE email = ?").bind(row.email).run(); ok = true; }
  }
  const form = await request.clone().formData().catch(() => null);
  if (!(form && form.get("confirm") === "1")) return json({ ok }); // a mail app's one-click POST
  return page(ok ? "<p>You're unsubscribed. You won't get more emails from me about your report.</p>" : broken);
}

// Pages has no cron, so due emails go out on site traffic: at most every 10 minutes, after the response is sent.
async function maybeDrip(ctx) {
  const { env } = ctx;
  if (!mailReady(env) || !env.DB || !env.CACHE || !ctx.waitUntil) return;
  if ((await bump(env, "drip:lock", 600)) > 1) return; // an atomic lock: only the first request in 10 minutes runs it
  ctx.waitUntil(ensureSchema(env).then(() => runDrip(env)).catch((e) => console.error(JSON.stringify({ drip: String(e.message).slice(0, 120) }))));
}

async function event({ request, env }) {
  if (!env.DB) return json({ ok: false });
  const b = await request.json().catch(() => ({}));
  if (!EVENT_TYPES.includes(b.type)) return fail("type");
  if (CONVERSION_TYPES.includes(b.type)) {
    if (request.headers.get("Sec-GPC") === "1" || request.headers.get("DNT") === "1") return json({ ok: true });
    const origin = request.headers.get("Origin");
    if (origin && origin !== new URL(request.url).origin) return fail("origin", 403);
    const ip = await sha(`${ipOf(request)}:${new Date().toISOString().slice(0, 10)}`);
    if ((await bump(env, `conversion:${ip}`, 90000)) > 240) return fail("limit", 429);
    b.id = null;
  }
  // Page address and referring site, anonymous conversion events only (owner, 6 Dec 2026: track which pages lead to bookings).
  // The path loses its query and hash, the referrer is a bare host, and neither is tied to a visitor.
  const conv = CONVERSION_TYPES.includes(b.type);
  const path = conv ? cleanPath(b.path) : null, ref = conv && typeof b.ref === "string" ? cleanRef(b.ref, new URL(request.url).hostname) : null;
  await env.DB.prepare("INSERT INTO events (id, report_id, type, created_at, path, ref) VALUES (?, ?, ?, ?, ?, ?)").bind(newId(), /^[A-Za-z0-9]{10}$/.test(b.id || "") ? b.id : null, b.type, new Date().toISOString(), path, ref).run();
  return json({ ok: true });
}
export const cleanPath = (p) => {
  const s = String(p || "").split(/[?#]/)[0].toLowerCase();
  return /^\/[a-z0-9\/_.-]{0,119}$/.test(s) ? (s.length > 1 && !s.endsWith("/") ? s + "/" : s) : null;
};
// "" = the visit came straight in, a host = another site sent it, null = the value was not a host (stored as direct).
export const cleanRef = (r, own) => {
  const h = String(r || "").toLowerCase().replace(/^www\./, "");
  if (!h) return "";
  return /^[a-z0-9][a-z0-9.-]{0,78}\.[a-z]{2,24}$/.test(h) && h !== own.replace(/^www\./, "") ? h : "";
};

async function checkout({ request, env }) {
  if (!payments(env)) return fail("setup", 409);
  const b = await request.json().catch(() => ({}));
  const r = /^[A-Za-z0-9]{10}$/.test(b.id || "") && (await env.DB.prepare("SELECT id FROM reports WHERE id = ?").bind(b.id).first());
  if (!r) return fail("not_found", 404);
  try { return json({ url: await createCheckout(env, b.id, new URL(request.url).origin) }); } catch { return fail("checkout", 422); }
}

async function webhook({ request, env }) {
  const body = await request.text();
  if (!(await verifyWebhook(env.WHOP_WEBHOOK_SECRET, request.headers, body))) return fail("signature", 401);
  const e = JSON.parse(body);
  if (e.type !== "payment.succeeded") return json({ ok: true, ignored: e.type });
  const p = paymentOf(e);
  await env.DB.prepare("INSERT OR IGNORE INTO purchases (id, report_id, whop_payment_id, email, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId(), p.reportId, p.id, p.email, new Date().toISOString()).run();
  if (p.reportId) await env.DB.prepare("UPDATE reports SET unlocked = 1 WHERE id = ?").bind(p.reportId).run();
  return json({ ok: true });
}

// Fallback when a payment arrived without the report id: match the checkout email to an unused purchase.
async function claim({ request, env }) {
  if (!env.DB) return fail("setup", 409);
  const b = await request.json().catch(() => ({}));
  if (!/^[A-Za-z0-9]{10}$/.test(b.id || "") || !EMAIL.test(String(b.email || ""))) return fail("invalid");
  if (env.TURNSTILE_SECRET_KEY) { const bad = await turnstile(env, b.token, ipOf(request)); if (bad) return tsFail(bad); }
  const email = String(b.email).toLowerCase();
  const p = await env.DB.prepare("SELECT id FROM purchases WHERE email = ? AND (report_id IS NULL OR report_id = ?) ORDER BY created_at DESC LIMIT 1").bind(email, b.id).first();
  if (!p) return fail("no_purchase", 404);
  await env.DB.batch([env.DB.prepare("UPDATE purchases SET report_id = ? WHERE id = ?").bind(b.id, p.id), env.DB.prepare("UPDATE reports SET unlocked = 1 WHERE id = ?").bind(b.id)]);
  return json({ ok: true });
}

function admin(request, env) {
  const want = `Bearer ${env.ADMIN_TOKEN || ""}`, got = request.headers.get("authorization") || "";
  if (!env.ADMIN_TOKEN || got.length !== want.length) return false;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return d === 0;
}
// A cell that starts like a formula is read as text by spreadsheet apps (CSV injection).
const csv = (v) => { const t = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" : "") + t.replace(/"/g, '""')}"`; };

// Every address typed into the Slop Score, newest first, with the email given and the score when a report exists
// (owner, 1 Dec 2026: "I want to see which links were submitted to the AI slop check and who did them"). Shown on
// /admin/scans/. No IPs are stored, so "who" is the email.
async function scansList(env) {
  const [tries, reports, leads] = await Promise.all([
    env.DB.prepare("SELECT input, ok, email, created_at FROM scan_tries ORDER BY created_at DESC LIMIT 1000").all(),
    env.DB.prepare("SELECT id, url, score, label, unlocked, created_at FROM reports ORDER BY created_at DESC LIMIT 2000").all(),
    env.DB.prepare("SELECT email, report_id FROM leads WHERE report_id IS NOT NULL").all(),
  ]);
  const byUrl = new Map(), emails = new Map();
  for (const r of reports.results) if (!byUrl.has(r.url)) byUrl.set(r.url, r);
  for (const l of leads.results) emails.set(l.report_id, [...new Set([...(emails.get(l.report_id) || []), l.email])]);
  const rows = tries.results.map((t) => {
    const c = checkUrl(t.input), r = c.ok ? byUrl.get(c.url) : null;
    return { at: t.created_at, input: t.input, valid: !!t.ok, email: t.email || (r && (emails.get(r.id) || [])[0]) || "", score: r ? r.score : null, label: r ? r.label : "", report: r ? r.id : "", paid: !!(r && r.unlocked) };
  });
  return json({ count: rows.length, reports: reports.results.length, rows });
}

// Read-only business numbers for Claude (owner, 6 Dec 2026). GET /api/slop-score/analytics/summary?days=7|30|90 with
// Authorization: Bearer <ANALYTICS_READ_TOKEN>. A separate token from ADMIN_TOKEN, because the admin token also opens the
// lead and email lists. Counts only: no emails, no IDs, no rows. Compares the window with the one just before it.
function reader(request, env) {
  const want = `Bearer ${env.ANALYTICS_READ_TOKEN || ""}`, got = request.headers.get("authorization") || "";
  if (!env.ANALYTICS_READ_TOKEN || env.ANALYTICS_READ_TOKEN.length < 24 || got.length !== want.length) return false;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return d === 0;
}
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 1000) / 10 : null);
const FORMS = [["free_ux_reviews", "audits"], ["contact_inquiries", "messages"], ["newsletter_signups", "subscribers"], ["slop_scans", "reports"], ["slop_leads", "leads"], ["slop_report_purchases", "purchases"]];
async function analyticsSummary(env, request) {
  const days = [7, 30, 90].includes(Number(new URL(request.url).searchParams.get("days"))) ? Number(new URL(request.url).searchParams.get("days")) : 30;
  const now = Date.now(), iso = (t) => new Date(t).toISOString();
  const win = { current: [iso(now - days * 864e5), iso(now)], previous: [iso(now - 2 * days * 864e5), iso(now - days * 864e5)] };
  const run = async (sql, ...a) => { try { return (await env.DB.prepare(sql).bind(...a).all()).results; } catch { return []; } };
  const out = { days, windows: { current: { from: win.current[0], to: win.current[1] }, previous: { from: win.previous[0], to: win.previous[1] } }, events: {}, submissions: {}, pages: {}, sources: {} };
  for (const [name, [from, to]] of Object.entries(win)) {
    const [types, pages, entries, forms] = await Promise.all([
      run("SELECT type, COUNT(*) n FROM events WHERE created_at >= ? AND created_at < ? AND type IN (" + CONVERSION_TYPES.map(() => "?").join(",") + ") GROUP BY type", from, to, ...CONVERSION_TYPES),
      run("SELECT path, type, COUNT(*) n FROM events WHERE created_at >= ? AND created_at < ? AND path IS NOT NULL GROUP BY path, type ORDER BY n DESC LIMIT 600", from, to),
      run("SELECT ref, COUNT(*) n FROM events WHERE type = 'site_page_viewed' AND ref IS NOT NULL AND created_at >= ? AND created_at < ? GROUP BY ref ORDER BY n DESC LIMIT 30", from, to),
      Promise.all(FORMS.map(([k, t]) => run(`SELECT COUNT(*) n FROM ${t} WHERE created_at >= ? AND created_at < ?`, from, to).then((r) => [k, (r[0] && r[0].n) || 0]))),
    ]);
    out.events[name] = Object.fromEntries(CONVERSION_TYPES.map((t) => [t, (types.find((r) => r.type === t) || {}).n || 0]));
    out.submissions[name] = Object.fromEntries(forms);
    const byPath = new Map();
    for (const r of pages) { const o = byPath.get(r.path) || { path: r.path }; o[r.type] = r.n; byPath.set(r.path, o); }
    out.pages[name] = [...byPath.values()].map((o) => ({ ...o, views: o.site_page_viewed || 0, booking_clicks: o.booking_started || 0, booking_click_rate_pct: o.site_page_viewed ? Math.round(((o.booking_started || 0) / o.site_page_viewed) * 1000) / 10 : null })).sort((a, b) => b.views - a.views).slice(0, 25);
    out.sources[name] = { visits_with_source_data: entries.reduce((n, r) => n + r.n, 0), direct: (entries.find((r) => r.ref === "") || {}).n || 0, referrers: entries.filter((r) => r.ref).map((r) => ({ host: r.ref, visits: r.n })) };
  }
  const dRows = await run("SELECT substr(created_at, 1, 10) d, type, COUNT(*) n FROM events WHERE created_at >= ? AND created_at < ? AND type IN ('site_page_viewed','booking_started','booking_submitted') GROUP BY d, type", win.current[0], win.current[1]);
  out.daily = Array.from({ length: days }, (_, i) => { const day = iso(now - (days - 1 - i) * 864e5).slice(0, 10), g = (t) => (dRows.find((r) => r.d === day && r.type === t) || {}).n || 0; return { day, views: g("site_page_viewed"), booking_clicks: g("booking_started"), booking_submitted: g("booking_submitted") }; });
  out.change_pct = { events: Object.fromEntries(CONVERSION_TYPES.map((t) => [t, pct(out.events.current[t], out.events.previous[t])])), submissions: Object.fromEntries(FORMS.map(([k]) => [k, pct(out.submissions.current[k], out.submissions.previous[k])])) };
  const [first] = await run("SELECT MIN(created_at) a FROM events"), [firstPath] = await run("SELECT MIN(created_at) a FROM events WHERE path IS NOT NULL"), [firstRef] = await run("SELECT MIN(created_at) a FROM events WHERE ref IS NOT NULL");
  out.coverage = { events_since: (first && first.a) || null, page_paths_since: (firstPath && firstPath.a) || null, referrers_since: (firstRef && firstRef.a) || null, not_measured: ["revenue and order values", "average project value", "Google Search Console clicks and queries", "Core Web Vitals", "unique visitors and sessions", "visitors who set Do Not Track or Global Privacy Control"], note: "Events are anonymous counts. A window before page_paths_since has no per-page numbers. Visits = first page views of a visit (the visits_with_source_data figure). Treat small counts as noise." };
  return json(out);
}

async function leadsCsv(env) {
  const { results } = await env.DB.prepare("SELECT email, url, report_id, consent_marketing, created_at FROM leads ORDER BY created_at DESC").all();
  const rows = ["email,url,report_id,consent_marketing,created_at", ...results.map((r) => [r.email, r.url, r.report_id, r.consent_marketing, r.created_at].map(csv).join(","))];
  return new Response(rows.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
}

async function stats(env) {
  const day = new Date().toISOString().slice(0, 10), week = new Date(Date.now() - 7 * 864e5).toISOString();
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).first();
  const [today, last7, purchases, leads] = await Promise.all([
    q("SELECT COUNT(*) n FROM reports WHERE created_at >= ?", day), q("SELECT COUNT(*) n FROM reports WHERE created_at >= ?", week),
    q("SELECT COUNT(*) n FROM purchases WHERE created_at >= ?", week), q("SELECT COUNT(*) n FROM leads WHERE created_at >= ?", week),
  ]);
  const { results } = await env.DB.prepare("SELECT type, COUNT(*) n FROM events WHERE created_at >= ? GROUP BY type").bind(week).all();
  return json({ scans_today: today.n, scans_7d: last7.n, purchases_7d: purchases.n, leads_7d: leads.n, clicks_7d: Object.fromEntries(results.map((r) => [r.type, r.n])) });
}

export async function handleApi(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/^\/api\/slop-score\/?/, "").replace(/\/$/, "");
  const m = request.method;
  try {
    if (path !== "status") await ensureSchema(env);
    if (path === "status" && m === "GET") await maybeDrip(ctx).catch(() => {});
    if (path === "status" && m === "GET") return json({ ready: ready(env) && (await ensureSchema(env), await hasBudget(env, EST.scan)), siteKey: env.TURNSTILE_SITE_KEY || null, payments: payments(env), payLink: payLink(env), embedKey: embedKey(env), price: SLOP.reportPrice });
    if (path === "scan" && m === "POST") return await scan(ctx);
    if (path.startsWith("report/") && m === "GET") return await report(env, path.slice(7));
    if (path.startsWith("shot/") && m === "GET") return await shotImg(env, path.slice(5));
    if (path === "lead" && m === "POST") return await lead(ctx);
    if (path === "unsubscribe" && (m === "GET" || m === "POST")) return await unsubscribe(request, env);
    if (path === "event" && m === "POST") return await event(ctx);
    if (path === "analytics/summary" && m === "GET") { if (!reader(request, env)) return fail("unauthorized", 401); if (!env.DB) return fail("setup", 409); return await analyticsSummary(env, request); }
    if (path === "checkout" && m === "POST") return await checkout(ctx);
    if (path === "whop-webhook" && m === "POST") return await webhook(ctx);
    if (path === "stripe-session" && m === "POST") return await stripeSession(ctx);
    if (path === "stripe-webhook" && m === "POST") return await stripeHook(ctx);
    if (path === "claim" && m === "POST") return await claim(ctx);
    if (path.startsWith("admin/")) {
      if (!admin(request, env)) return fail("unauthorized", 401);
      if (!env.DB) return fail("setup", 409);
      if (path === "admin/leads.csv") return await leadsCsv(env);
      if (path === "admin/stats") return await stats(env);
      if (path === "admin/drip") return json({ sent: await runDrip(env, 50) });
      if (path === "admin/scans") return await scansList(env);
      if (path === "admin/analytics") return await analyticsSummary(env, request); // the /admin/analytics/ page, opened with the admin token
    }
    return fail("not_found", 404);
  } catch (e) {
    const err = String(e && e.message).slice(0, 120);
    console.error(JSON.stringify({ path, stage, err }));
    return json({ error: "server", stage: path === "scan" ? stage : undefined, detail: admin(request, env) ? err : undefined }, 422); // Cloudflare swaps 5xx bodies for its own page
  }
}

// "Ask Sam's AI" chat, routed from functions/api/ask/[[path]].js. The site facts are prompt-cached for an hour, so repeat messages read them at a tenth of the input price. Needs CACHE, DB (question log and the spend guard), ANTHROPIC_API_KEY and Turnstile.
export const askReady = (env) => Boolean(env.CACHE && env.DB && env.ANTHROPIC_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY);

async function askLimited(env, ip) {
  const now = new Date(), hour = now.toISOString().slice(0, 13), day = now.toISOString().slice(0, 10);
  // Count first, then compare what came back: no read-then-write gap for parallel messages to slip through.
  const [h, d] = await Promise.all([bump(env, `ask:h:${ip}:${hour}`, 3700), bump(env, `ask:d:${ip}:${day}`, 90000)]);
  if (h > ASK.perHour || d > ASK.perDay) return "rate";
  if ((await bump(env, `ask:cap:${day}`, 90000)) > ASK.dailyCap) return "cap";
  return null;
}

async function ask(ctx) {
  const { request, env } = ctx;
  if (!askReady(env)) return fail("setup", 409);
  const b = await request.json().catch(() => ({}));
  const msgs = cleanMessages(b.messages);
  if (!msgs) return fail("invalid");
  const ip = ipOf(request);
  // One Turnstile pass opens a short session, so every message after the first needs no new challenge.
  let sid = /^[A-Za-z0-9]{16}$/.test(b.sid || "") && (await env.CACHE.get(`ask:s:${b.sid}`)) ? b.sid : "";
  if (!sid) {
    if (!admin(request, env)) { const bad = await turnstile(env, b.token, ip); if (bad) return tsFail(bad); }
    sid = newId(16);
    await env.CACHE.put(`ask:s:${sid}`, "1", { expirationTtl: ASK.sessionHours * 3600 });
  }
  // Errors after this point still carry the session, so the next try doesn't resend a spent Turnstile token.
  const keep = (r) => { r.headers.set("x-ask-sid", sid); return r; };
  const lim = await askLimited(env, ip);
  if (lim) return keep(fail(lim, 429));
  await ensureSchema(env);
  if (!(await take(env, EST.ask))) return keep(fail("cap", 429)); // free credit guard
  // A busy or briefly failing model must not read as "offline" (owner, 9 Dec 2026: "assistant is offline on ai chat, fix it"):
  // one more try after a short wait on 429, 5xx and 529, then the fallback model, and the real status goes to the log.
  const call = (model) => fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: ASK.maxTokens, stream: true, system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral", ttl: "1h" } }], messages: msgs }),
  });
  const model0 = env.ASK_MODEL || ASK.model;
  let stream = null, again = true, tried = 0;
  for (const model of [model0, model0, ASK.fallback]) {
    if (model === model0 && tried && !again) continue; // the same model is retried only for a busy or failing server
    if (tried) await new Promise((r) => setTimeout(r, 700));
    tried++;
    let res;
    try { res = await call(model); } catch (e) { again = true; console.error(JSON.stringify({ ask: "fetch", model, err: String(e && e.message).slice(0, 80) })); continue; }
    if (res.ok && res.body) {
      // A 200 can still carry an error event instead of words (overloaded): that counts as a failed try, not an empty answer.
      stream = await peekText(res.body);
      if (stream) break;
      again = true; console.error(JSON.stringify({ ask: "empty", model }));
      continue;
    }
    let why = ""; try { why = (await res.text()).slice(0, 160); } catch { /* body unreadable */ }
    console.error(JSON.stringify({ ask: res.status, model, why }));
    again = res.status === 429 || res.status >= 500;
    if (res.status === 401 || res.status === 403) break; // a bad key is not fixed by trying again
  }
  if (!stream) { await settle(env, EST.ask, ASK.model, {}); return keep(fail("model", 422)); }
  const question = msgs[msgs.length - 1].content, page = String(b.page || "").slice(0, 200), src = b.src === "chip" ? "chip" : "typed";
  const log = (answer, meta) => {
    const id = newId(), at = new Date().toISOString(), u = (meta && meta.usage) || {}, model = (meta && meta.model) || ASK.model;
    const p = Promise.all([
      env.DB.prepare("INSERT INTO asks (id, session, page, question, answer, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(id, sid, page, question, answer.slice(0, 2000), at).run(),
      // What each answer cost, so the daily report shows where the credit goes (senior designer's Loom, 30 Nov 2026).
      env.DB.prepare("INSERT INTO ask_info (ask_id, src, created_at) VALUES (?, ?, ?)").bind(id, src, at).run(),
      ...((question.match(/[^\s@<>()]{1,64}@[^\s@<>()]{1,255}\.[a-z]{2,24}/gi) || []).slice(0, 2).map((m) => env.DB.prepare("INSERT INTO ask_leads (id, session, email, page, how, created_at) VALUES (?, ?, ?, ?, 'in a question', ?)").bind(newId(), sid, m.toLowerCase(), page, at).run())),
      env.DB.prepare("INSERT INTO ask_usage (id, ask_id, model, input, output, cache_write, cache_read, usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(newId(), id, model, u.input_tokens || 0, u.output_tokens || 0, u.cache_creation_input_tokens || 0, u.cache_read_input_tokens || 0, costOf(model, u), at).run(),
      settle(env, EST.ask, (meta && meta.model) || ASK.model, meta && meta.usage),
    ]).catch(() => {});
    if (ctx.waitUntil) ctx.waitUntil(p);
  };
  return new Response(stream.pipeThrough(sseToText(log)), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-ask-sid": sid } });
}

async function asksCsv(env) {
  const { results } = await env.DB.prepare("SELECT created_at, page, question, answer FROM asks ORDER BY created_at DESC LIMIT 2000").all();
  const rows = ["created_at,page,question,answer", ...results.map((r) => [r.created_at, r.page, r.question, r.answer].map(csv).join(","))];
  return new Response(rows.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
}

// An email left in the chat ("Want Sam to follow up?"): kept with the chat session, and Sam gets the questions of that
// chat by email at once. Needs a live chat session; at most 5 a visitor a day.
async function askEmail(ctx) {
  const { request, env } = ctx;
  if (!env.DB || !env.CACHE) return fail("setup", 409);
  const b = await request.json().catch(() => ({}));
  const email = clip(b.email, 200).toLowerCase(), sid = /^[A-Za-z0-9]{16}$/.test(b.sid || "") ? b.sid : "";
  if (!EMAIL.test(email)) return fail("email");
  if (!sid || !(await env.CACHE.get(`ask:s:${sid}`))) return fail("session", 409);
  const k = `ask:mail:${ipOf(request)}:${new Date().toISOString().slice(0, 10)}`;
  if ((await bump(env, k, 90000)) > 5) return fail("rate", 429);
  await ensureSchema(env);
  const page = clip(b.page, 200), at = new Date().toISOString();
  await env.DB.prepare("INSERT INTO ask_leads (id, session, email, page, how, created_at) VALUES (?, ?, ?, ?, 'chat form', ?)").bind(newId(), sid, email, page, at).run();
  const { results } = await env.DB.prepare("SELECT question FROM asks WHERE session = ? ORDER BY created_at").bind(sid).all();
  const send = sendToSam(env, `Ask AI lead: ${email}`, [`<b>${esc(email)}</b> left their email in Ask Sam's AI on ${esc(page || "/")}.`, `<b>What they asked:</b><br>${(results || []).map((r) => esc(r.question)).join("<br>") || "(nothing yet)"}`], email).catch(() => {});
  if (ctx.waitUntil) ctx.waitUntil(send); else await send;
  return json({ ok: true });
}

// Every email the site has collected, newest first: Ask AI, Slop Score, newsletter, free audit and contact form.
async function emailsCsv(env) {
  const [a, l, t, s, au, m] = await env.DB.batch([
    env.DB.prepare("SELECT created_at, email, 'ask-ai' src, page detail FROM ask_leads"),
    env.DB.prepare("SELECT created_at, email, 'slop-score' src, url detail FROM leads"),
    env.DB.prepare("SELECT created_at, email, 'slop-score-try' src, input detail FROM scan_tries WHERE email IS NOT NULL"),
    env.DB.prepare("SELECT created_at, email, 'newsletter' src, source detail FROM subscribers"),
    env.DB.prepare("SELECT created_at, email, 'free-audit' src, url detail FROM audits"),
    env.DB.prepare("SELECT created_at, email, 'contact' src, company detail FROM messages"),
  ]);
  const rows = [a, l, t, s, au, m].flatMap((x) => x.results || []).sort((x, y) => (x.created_at < y.created_at ? 1 : -1));
  const out = ["created_at,email,source,detail", ...rows.map((r) => [r.created_at, r.email, r.src, r.detail].map(csv).join(","))];
  return new Response(out.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
}

// Site searches (Insights and Resources), logged so the daily report shows what visitors look for. No IP is stored;
// at most 60 a visitor an hour.
async function search({ request, env }) {
  if (!env.DB || !env.CACHE) return json({ ok: false });
  const b = await request.json().catch(() => ({}));
  const q = clip(b.q, 100), place = ["insights", "resources"].includes(b.place) ? b.place : "";
  if (!place || q.length < 2) return fail("invalid");
  const k = `srch:${ipOf(request)}:${new Date().toISOString().slice(0, 13)}`;
  if ((await bump(env, k, 3700)) > 60) return json({ ok: false });
  await ensureSchema(env);
  await env.DB.prepare("INSERT INTO searches (id, place, q, page, created_at) VALUES (?, ?, ?, ?, ?)").bind(newId(), place, q.toLowerCase(), clip(b.page, 200), new Date().toISOString()).run();
  return json({ ok: true });
}

// Article reads, one per visitor per article a session (the browser sends it once), so Insights can offer "Most read"
// from real numbers. No IP stored; at most 120 an hour per visitor.
async function articleView({ request, env }) {
  if (!env.DB || !env.CACHE) return json({ ok: false });
  const b = await request.json().catch(() => ({}));
  const slug = /^[a-z0-9-]{3,90}$/.test(b.slug || "") ? b.slug : "";
  if (!slug) return fail("invalid");
  const k = `view:${ipOf(request)}:${new Date().toISOString().slice(0, 13)}`;
  if ((await bump(env, k, 3700)) > 120) return json({ ok: false });
  await ensureSchema(env);
  await env.DB.prepare("INSERT INTO views (slug, day, n) VALUES (?, ?, 1) ON CONFLICT(slug, day) DO UPDATE SET n = n + 1").bind(slug, new Date().toISOString().slice(0, 10)).run();
  return json({ ok: true });
}

// The most read articles of the last 30 days, cached for 10 minutes.
async function popular({ env }) {
  if (!env.DB || !env.CACHE) return json({ list: [] });
  const hit = await env.CACHE.get("views:top");
  if (hit) return new Response(hit, { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } });
  await ensureSchema(env);
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const { results } = await env.DB.prepare("SELECT slug, SUM(n) n FROM views WHERE day >= ? GROUP BY slug ORDER BY n DESC LIMIT 12").bind(since).all();
  const body = JSON.stringify({ list: results || [] });
  await env.CACHE.put("views:top", body, { expirationTtl: 600 });
  return new Response(body, { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } });
}

// One day's report (UTC day): Ask Sam's AI questions and what they cost, the whole AI spend, site searches, scans
// and new leads. JSON for the admin link, and the lines of the daily email.
export async function dayReport(env, day) {
  const from = `${day}T00:00:00.000Z`, to = `${day}T23:59:59.999Z`;
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const [asks, use, spend, srch, scans, leads, subs, reads, aleads, tries] = await env.DB.batch([
    q("SELECT a.created_at, a.page, a.question, a.session, u.usd, i.src FROM asks a LEFT JOIN ask_usage u ON u.ask_id = a.id LEFT JOIN ask_info i ON i.ask_id = a.id WHERE a.created_at BETWEEN ? AND ? ORDER BY a.created_at", from, to),
    q("SELECT COUNT(*) n, COALESCE(SUM(usd),0) usd, COALESCE(SUM(input),0) i, COALESCE(SUM(output),0) o, COALESCE(SUM(cache_read),0) cr, COALESCE(SUM(cache_write),0) cw FROM ask_usage WHERE created_at BETWEEN ? AND ?", from, to),
    q("SELECT k, usd FROM spend WHERE k IN ('total', ?)", `day:${day}`),
    q("SELECT place, q, COUNT(*) n FROM searches WHERE created_at BETWEEN ? AND ? GROUP BY place, q ORDER BY n DESC LIMIT 40", from, to),
    q("SELECT COUNT(*) n FROM reports WHERE created_at BETWEEN ? AND ?", from, to),
    q("SELECT COUNT(*) n FROM leads WHERE created_at BETWEEN ? AND ?", from, to),
    q("SELECT COUNT(*) n FROM subscribers WHERE created_at BETWEEN ? AND ?", from, to),
    q("SELECT slug, n FROM views WHERE day = ? ORDER BY n DESC LIMIT 15", day),
    q("SELECT created_at, email, page, how FROM ask_leads WHERE created_at BETWEEN ? AND ? ORDER BY created_at", from, to),
    q("SELECT t.created_at, t.input, t.ok, COALESCE(t.email, '') email FROM scan_tries t WHERE t.created_at BETWEEN ? AND ? ORDER BY t.created_at", from, to),
  ]);
  const sp = (k) => Number(((spend.results || []).find((r) => r.k === k) || {}).usd || 0);
  const a = asks.results || [], u = (use.results || [])[0] || {};
  return {
    day,
    ask: { questions: a.length, chats: new Set(a.map((r) => r.session)).size, usd: Number(u.usd || 0), tokens: { input: u.i || 0, output: u.o || 0, cacheRead: u.cr || 0, cacheWrite: u.cw || 0 }, list: a.map((r) => ({ at: r.created_at, page: r.page, q: r.question, usd: r.usd, src: r.src || "typed" })), emails: aleads.results || [] },
    slop: { tries: tries.results || [] },
    spend: { day: sp(`day:${day}`), total: sp("total"), budget: Number(env.AI_BUDGET_USD) || BUDGET.total },
    searches: srch.results || [],
    reads: reads.results || [],
    scans: ((scans.results || [])[0] || {}).n || 0, leads: ((leads.results || [])[0] || {}).n || 0, subscribers: ((subs.results || [])[0] || {}).n || 0,
  };
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const usdF = (n) => `$${Number(n || 0).toFixed(n && n < 0.1 ? 4 : 2)}`;
export function reportLines(r) {
  const lines = [
    `<b>Site report for ${r.day}</b> (UTC day)`,
    `<b>Ask Sam's AI:</b> ${r.ask.questions} questions in ${r.ask.chats} chats, ${usdF(r.ask.usd)} (${r.ask.tokens.input + r.ask.tokens.cacheRead + r.ask.tokens.cacheWrite} tokens in, ${r.ask.tokens.output} out).`,
    `<b>AI credit:</b> ${usdF(r.spend.day)} spent this day (chat and Slop Score scans), ${usdF(r.spend.total)} of ${usdF(r.spend.budget)} so far, ${usdF(Math.max(0, r.spend.budget - r.spend.total))} left.`,
    `<b>Slop Score:</b> ${r.scans} scans, ${r.leads} emails left. <b>Newsletter:</b> ${r.subscribers} new.`,
  ];
  if (r.searches.length) lines.push(`<b>Searches:</b><br>${r.searches.map((s) => `${esc(s.q)} (${s.place}${s.n > 1 ? `, ${s.n}x` : ""})`).join("<br>")}`);
  else lines.push("<b>Searches:</b> none.");
  if (r.ask.emails && r.ask.emails.length) lines.push(`<b>Emails from Ask AI:</b><br>${r.ask.emails.map((e) => `${esc(e.email)} (${esc(e.how)}, ${esc(e.page || "/")})`).join("<br>")}`);
  if (r.slop && r.slop.tries.length) lines.push(`<b>Slop Score, every address typed:</b><br>${r.slop.tries.map((t) => `${esc(t.created_at.slice(11, 16))} ${esc(t.input)}${t.ok ? "" : " (not a valid address)"}${t.email ? ` · ${esc(t.email)}` : ""}`).join("<br>")}`);
  if (r.reads && r.reads.length) lines.push(`<b>Articles read:</b> ${r.reads.reduce((a, x) => a + x.n, 0)}<br>${r.reads.map((x) => `${esc(x.slug)} (${x.n})`).join("<br>")}`);
  if (r.ask.list.length) lines.push(`<b>Every question:</b><br>${r.ask.list.map((x) => `${esc(x.at.slice(11, 16))} ${esc(x.page || "")}${x.src === "chip" ? " [tapped]" : ""}: ${esc(x.q)}${x.usd != null ? ` <span style="color:#8e8e93">${usdF(x.usd)}</span>` : ""}`).join("<br>")}`);
  return lines;
}

// Pages has no cron: the first chat status check after midnight UTC sends yesterday's report to Sam, once.
async function maybeDaily(ctx) {
  const { env } = ctx;
  if (!mailReady(env) || !env.DB || !env.CACHE || !ctx.waitUntil) return;
  const day = new Date(Date.now() - 864e5).toISOString().slice(0, 10), key = `report:sent:${day}`;
  if ((await bump(env, key, 3 * 86400)) > 1) return; // atomic: the day's report goes out once
  ctx.waitUntil(ensureSchema(env).then(() => dayReport(env, day)).then((r) => sendToSam(env, `Site report ${day}: ${r.ask.questions} AI questions, ${usdF(r.spend.day)} spent`, reportLines(r))).catch((e) => console.error(JSON.stringify({ daily: String(e.message).slice(0, 120) }))));
}

export async function handleAsk(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/^\/api\/ask\/?/, "").replace(/\/$/, "");
  try {
    if (path === "status" && request.method === "GET") { await maybeDrip(ctx).catch(() => {}); await maybeDaily(ctx).catch(() => {}); }
    if (path === "search" && request.method === "POST") return await search(ctx);
    if (path === "email" && request.method === "POST") return await askEmail(ctx);
    if (path === "admin/emails.csv") {
      if (!admin(request, env)) return fail("unauthorized", 401);
      if (!env.DB) return fail("setup", 409);
      await ensureSchema(env);
      return await emailsCsv(env);
    }
    if (path === "view" && request.method === "POST") return await articleView(ctx);
    if (path === "popular" && request.method === "GET") return await popular(ctx);
    if (path === "admin/report") {
      if (!admin(request, env)) return fail("unauthorized", 401);
      if (!env.DB) return fail("setup", 409);
      await ensureSchema(env);
      const day = /^\d{4}-\d{2}-\d{2}$/.test(new URL(request.url).searchParams.get("day") || "") ? new URL(request.url).searchParams.get("day") : new Date().toISOString().slice(0, 10);
      const r = await dayReport(env, day);
      if (new URL(request.url).searchParams.get("format") === "html") return new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Site report ${day}</title><body style="max-width:760px;margin:0 auto;padding:32px 20px;font:15px/1.6 system-ui;background:#121214;color:#f5f5f7">${reportLines(r).map((l) => `<p>${l}</p>`).join("")}`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      return json(r);
    }
    if (path === "status" && request.method === "GET") return json({ ready: askReady(env) && (await ensureSchema(env), await hasBudget(env, EST.ask)), siteKey: env.TURNSTILE_SITE_KEY || null });
    if (path === "" && request.method === "POST") return await ask(ctx);
    if (path === "admin/questions.csv") {
      if (!admin(request, env)) return fail("unauthorized", 401);
      if (!env.DB) return fail("setup", 409);
      await ensureSchema(env);
      return await asksCsv(env);
    }
    return fail("not_found", 404);
  } catch (e) {
    console.error(JSON.stringify({ ask: path, err: String(e && e.message).slice(0, 120) }));
    return fail("server", 422);
  }
}

// /slop-score/r/:id serves the static result page with a share title that carries the score.
export async function handleResultPage(ctx) {
  const { request, env, params } = ctx;
  const page = await env.ASSETS.fetch(new Request(new URL("/slop-score/r/", request.url)));
  const id = String(params.id || "");
  if (!env.DB || !/^[A-Za-z0-9]{10}$/.test(id)) return page;
  let r = null;
  try { await ensureSchema(env); r = await env.DB.prepare("SELECT score, url FROM reports WHERE id = ?").bind(id).first(); } catch { return page; }
  if (!r) return page;
  const domain = new URL(r.url).hostname.replace(/^www\./, "");
  const title = `${domain} got a Slop Score of ${r.score}/100`;
  const desc = "Lower is better. See how AI-generated your own site looks, free, in about 30 seconds.";
  const set = (attr) => ({ element(el) { el.setAttribute("content", attr); } });
  return new HTMLRewriter()
    .on("title", { element(el) { el.setInnerContent(`${title} | Sam Vllaco`); } })
    .on('meta[property="og:title"]', set(title)).on('meta[name="twitter:title"]', set(title))
    .on('meta[property="og:description"]', set(desc)).on('meta[name="twitter:description"]', set(desc))
    .transform(page);
}

// Free UX audit requests (owner, 27 Nov 2026: "create free audit so people land and take free audits on our site, I audit
// them personally and send a Loom and offer fixes"). Routed from functions/api/audit/[[path]].js. Each request is kept in
// D1 (audits) when DB is bound and emailed to Sam with the visitor as reply-to. No email goes to the address typed in the
// form, so the form cannot be used to send mail to strangers. A hidden field and 3 requests per visitor a day keep spam out.
// Read them: GET /api/audit/admin/audits.csv with Authorization: Bearer <ADMIN_TOKEN>.
const URLISH = /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i;
const clip = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
export async function handleAudit(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/^\/api\/audit\/?/, "").replace(/\/$/, "");
  try {
    if (path === "status" && request.method === "GET") return json({ ready: Boolean(env.DB || mailReady(env)), saving: Boolean(env.DB), emailing: mailReady(env) });
    if (path === "admin/audits.csv") {
      if (!admin(request, env)) return fail("forbidden", 403);
      if (!env.DB) return fail("no_db", 404);
      await ensureSchema(env);
      const { results } = await env.DB.prepare("SELECT created_at, name, email, url, focus, details, mailed FROM audits ORDER BY created_at DESC LIMIT 2000").all();
      const rows = ["created_at,name,email,url,focus,details,mailed", ...results.map((r) => [r.created_at, r.name, r.email, r.url, r.focus, r.details, r.mailed].map(csv).join(","))];
      return new Response(rows.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
    }
    if (path !== "" || request.method !== "POST") return fail("not_found", 404);
    const b = await request.json().catch(() => ({}));
    if (b.website2) return json({ ok: true }); // hidden field, only bots fill it
    const name = clip(b.name, 80), email = clip(b.email, 200).toLowerCase(), url = clip(b.url, 300), focus = clip(b.focus, 200), details = clip(b.details, 2000);
    if (!EMAIL.test(email)) return fail("email");
    if (!URLISH.test(url)) return fail("url");
    if (!env.DB && !mailReady(env)) return fail("unavailable", 422);
    const ip = await sha(`${ipOf(request)}:${new Date().toISOString().slice(0, 10)}`);
    if (env.CACHE) {
      if ((await bump(env, `audit:${ip}`, 90000)) > 3) return fail("limit", 429);
    }
    const id = newId(), at = new Date().toISOString();
    if (env.DB) { await ensureSchema(env); await env.DB.prepare("INSERT INTO audits (id, name, email, url, focus, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, name, email, url, focus, details, at).run(); }
    const e = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const href = /^https?:/i.test(url) ? url : `https://${url}`;
    let mailed = false;
    try {
      const r = await sendToSam(env, `Free audit request: ${url}`, [
        `<b>${e(name || "Someone")}</b> (${e(email)}) asked for a free audit.`,
        `Product: <a href="${e(href)}">${e(url)}</a>`,
        focus ? `Focus: ${e(focus)}` : "",
        details ? `Details: ${e(details).replace(/\n/g, "<br>")}` : "",
        "Reply to this email to answer them directly.",
      ].filter(Boolean), email);
      mailed = Boolean(r && r.ok);
    } catch (err) { console.error(JSON.stringify({ audit_mail: String(err.message || err).slice(0, 160) })); }
    if (mailed && env.DB) await env.DB.prepare("UPDATE audits SET mailed = 1 WHERE id = ?").bind(id).run();
    if (!mailed && !env.DB) return fail("unavailable", 422);
    return json({ ok: true });
  } catch (err) {
    console.error(JSON.stringify({ audit: String(err.message || err).slice(0, 200) }));
    return json({ error: "server" }, 422);
  }
}

// Send a message (owner, 28 Nov 2026: a "Book a call / Send message" switch on /book/ "so they can message us on the
// contact form as well"). Same shape as the free audit: kept in D1 when bound, emailed to Sam with the visitor as
// reply-to, a hidden field and 5 messages per visitor a day against spam.
export async function handleMessage(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/^\/api\/message\/?/, "").replace(/\/$/, "");
  try {
    if (path === "status" && request.method === "GET") return json({ ready: Boolean(env.DB || mailReady(env)), saving: Boolean(env.DB), emailing: mailReady(env) });
    if (path === "admin/messages.csv") {
      if (!admin(request, env)) return fail("forbidden", 403);
      if (!env.DB) return fail("no_db", 404);
      await ensureSchema(env);
      const { results } = await env.DB.prepare("SELECT * FROM messages ORDER BY created_at DESC LIMIT 2000").all();
      const rows = ["created_at,name,email,company,needs,budget,timeline,message,mailed", ...results.map((r) => [r.created_at, r.name, r.email, r.company, r.needs, r.budget, r.timeline, r.message, r.mailed].map((v) => csv(v == null ? "" : v)).join(","))];
      return new Response(rows.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
    }
    if (path !== "" || request.method !== "POST") return fail("not_found", 404);
    const b = await request.json().catch(() => ({}));
    if (b.website2) return json({ ok: true });
    const name = clip(b.name, 80), email = clip(b.email, 200).toLowerCase(), company = clip(b.company, 200), message = String(b.message ?? "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, 4000);
    // Optional, so writing feels safer than booking a call (owner, 28 Nov 2026): what they need, a budget, a timeline.
    const needs = clip(Array.isArray(b.needs) ? b.needs.join(", ") : b.needs, 400), budget = clip(b.budget, 60), timeline = clip(b.timeline, 60), heard = clip(b.heard, 60);
    if (!EMAIL.test(email)) return fail("email");
    if (message.trim().length < 10) return fail("message");
    if (!env.DB && !mailReady(env)) return fail("unavailable", 422);
    const ip = await sha(`${ipOf(request)}:${new Date().toISOString().slice(0, 10)}`);
    if (env.CACHE) {
      if ((await bump(env, `msg:${ip}`, 90000)) > 5) return fail("limit", 429);
    }
    const id = newId(), at = new Date().toISOString();
    if (env.DB) {
      await ensureSchema(env);
      try {
        await env.DB.prepare("INSERT INTO messages (id, name, email, company, needs, budget, timeline, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(id, name, email, company, needs, budget, timeline, heard ? `Heard about me from: ${heard}\n\n${message}` : message, at).run();
      } catch {
        // A messages table made before the optional fields existed: keep them inside the message instead.
        const extra = [needs && `Needs: ${needs}`, budget && `Budget: ${budget}`, timeline && `Timeline: ${timeline}`, heard && `Heard about me from: ${heard}`].filter(Boolean).join("\n");
        await env.DB.prepare("INSERT INTO messages (id, name, email, company, message, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(id, name, email, company, extra ? `${extra}\n\n${message}` : message, at).run();
      }
    }
    const e = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    let mailed = false;
    try {
      const r = await sendToSam(env, `New message from ${name || email}`, [
        `<b>${e(name || "Someone")}</b> (${e(email)}) sent a message from samvllaco.com/book/.`,
        company ? `Company or product: ${e(company)}` : "",
        needs ? `Needs: ${e(needs)}` : "",
        budget ? `Budget: ${e(budget)}` : "",
        timeline ? `Timeline: ${e(timeline)}` : "",
        heard ? `Heard about me from: ${e(heard)}` : "",
        `${e(message).replace(/\n/g, "<br>")}`,
        "Reply to this email to answer them directly.",
      ].filter(Boolean), email);
      mailed = Boolean(r && r.ok);
    } catch (err) { console.error(JSON.stringify({ message_mail: String(err.message || err).slice(0, 160) })); }
    if (mailed && env.DB) await env.DB.prepare("UPDATE messages SET mailed = 1 WHERE id = ?").bind(id).run();
    if (!mailed && !env.DB) return fail("unavailable", 422);
    return json({ ok: true });
  } catch (err) {
    console.error(JSON.stringify({ message: String(err.message || err).slice(0, 200) }));
    return json({ error: "server" }, 422);
  }
}

// Newsletter sign-up at the end of every article (owner, 28 Nov 2026: "add thanks for reading, subscribe to newsletter,
// remove go to top"). Kept in D1 (one row per email) when bound, and Sam gets an email for each new subscriber. A hidden
// field and 5 tries per visitor a day stop spam. List: GET /api/subscribe/admin/subscribers.csv with the admin token.
export async function handleSubscribe(ctx) {
  const { request, env } = ctx;
  const path = new URL(request.url).pathname.replace(/^\/api\/subscribe\/?/, "").replace(/\/$/, "");
  try {
    if (path === "admin/subscribers.csv") {
      if (!admin(request, env)) return fail("forbidden", 403);
      if (!env.DB) return fail("no_db", 404);
      await ensureSchema(env);
      const { results } = await env.DB.prepare("SELECT * FROM subscribers ORDER BY created_at DESC LIMIT 5000").all();
      const rows = ["created_at,email,source,mailed", ...results.map((r) => [r.created_at, r.email, r.source, r.mailed].map((v) => csv(v == null ? "" : v)).join(","))];
      return new Response(rows.join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store" } });
    }
    if (path !== "" || request.method !== "POST") return fail("not_found", 404);
    const b = await request.json().catch(() => ({}));
    if (b.website2) return json({ ok: true });
    const email = clip(b.email, 200).toLowerCase(), source = clip(b.source, 200);
    if (!EMAIL.test(email)) return fail("email");
    if (!env.DB && !mailReady(env)) return fail("unavailable", 422);
    const ip = await sha(`${ipOf(request)}:${new Date().toISOString().slice(0, 10)}`);
    if (env.CACHE) {
      if ((await bump(env, `sub:${ip}`, 90000)) > 5) return fail("limit", 429);
    }
    const id = newId(), at = new Date().toISOString();
    let fresh = true;
    if (env.DB) {
      await ensureSchema(env);
      const r = await env.DB.prepare("INSERT OR IGNORE INTO subscribers (id, email, source, created_at) VALUES (?, ?, ?, ?)").bind(id, email, source, at).run();
      fresh = Boolean(r && r.meta && r.meta.changes);
    }
    if (!fresh) return json({ ok: true, already: true });
    const e = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    let mailed = false;
    try {
      const r = await sendToSam(env, `New newsletter subscriber: ${email}`, [
        `<b>${e(email)}</b> subscribed to the newsletter on samvllaco.com.`,
        source ? `From: ${e(source)}` : "",
      ].filter(Boolean), email);
      mailed = Boolean(r && r.ok);
    } catch (err) { console.error(JSON.stringify({ subscribe_mail: String(err.message || err).slice(0, 160) })); }
    if (mailed && env.DB) await env.DB.prepare("UPDATE subscribers SET mailed = 1 WHERE id = ?").bind(id).run();
    if (!mailed && !env.DB) return fail("unavailable", 422);
    return json({ ok: true });
  } catch (err) {
    console.error(JSON.stringify({ subscribe: String(err.message || err).slice(0, 200) }));
    return json({ error: "server" }, 422);
  }
}

export { bump, peek }; // for the tests
