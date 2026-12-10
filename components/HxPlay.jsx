"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { feel } from "../lib/feel";
import { reduced, finePointer } from "../lib/motion";
import { BOOKING_URL } from "../lib/site";

// The How I work / How it works scenes as one story (owner, 3 Dec 2026; HowMocks.jsx):
// 1) A scene plays its story once when it comes on: it gets [data-on]. On the pinned How I work stage HowIWorkMotion
//    decides (the screen being shown); everywhere else a scene is on while half of it is in view.
// 2) Its parts answer clicks (they sit inside the card's link, so a click on them stays in the picture): pick another
//    day or time and the booking toast follows; point at or click a delivered screen and the selection moves to it.
//    Clicks tick (lib/feel), nothing plays a sound by itself.
// 3) The delivered scene counts its hours up to 46 as it comes on, while the 48h bar fills.
export default function HxPlay() {
  const pathname = usePathname();
  useEffect(() => {
    const all = [...document.querySelectorAll(".hx")];
    if (!all.length) return undefined;
    const abort = new AbortController();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target.closest(".hw-gs")) return; // the pinned stage is driven by HowIWorkMotion
      e.target.toggleAttribute("data-on", e.isIntersecting);
    }), { threshold: 0.5 });
    all.forEach((el) => io.observe(el));

    // The story plays again when the mouse comes onto a scene that is on (owner, 10 Dec 2026: "I want all of this ...
    // animated in hover"). Once per entry, never while it is still playing (1.8 s), never after the visitor has
    // changed the scene by hand (.hx-user), and not for reduced motion.
    const played = new WeakMap();
    all.forEach((el) => (el.closest("li, a") || el).addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || reduced() || !finePointer()) return;
      if (!el.hasAttribute("data-on") || el.classList.contains("hx-user")) return;
      const now = performance.now();
      if (now - (played.get(el) || 0) < 1800) return;
      played.set(el, now);
      el.removeAttribute("data-on");
      void el.offsetWidth;
      el.setAttribute("data-on", "");
    }, { signal: abort.signal }));

    // Hours: 0 to 46 over 0.9s, starting as the selection lands.
    const timers = new Map();
    const count = (sc) => {
      const out = sc.querySelector('[data-hx-out="hours"]');
      if (!out) return;
      cancelAnimationFrame(timers.get(sc));
      if (reduced() || !document.documentElement.classList.contains("is-live")) { out.textContent = "46"; return; }
      out.textContent = "0";
      const t0 = performance.now() + 500;
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 900));
        out.textContent = String(Math.round(46 * (1 - Math.pow(1 - p, 3))));
        if (p < 1) timers.set(sc, requestAnimationFrame(step));
      };
      timers.set(sc, requestAnimationFrame(step));
    };
    // Real free times (owner, 3 Dec 2026: "make it real interactive"): Cal.com's public slots API (CORS open, no key)
    // for the next two weeks in the visitor's time zone, kept for 10 minutes in this tab. The first four days with
    // free times and the first three times of the picked day replace the drawn ones; without an answer the drawing stays.
    const [, user, slug] = BOOKING_URL ? new URL(BOOKING_URL).pathname.split("/") : [];
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    let days = null;
    const fmtT = (iso) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });
    const fmtD = (d) => { const x = new Date(d + "T12:00:00Z"); return x.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }) + " " + x.getUTCDate(); };
    const paint = (sc, di = 1, si = 1) => {
      if (!days?.length) return;
      di = Math.max(0, Math.min(di, days.length - 1));
      const dEls = [...sc.querySelectorAll('.hx-days [data-hx="day"]')];
      dEls.forEach((el, k) => { const d = days[k]; el.hidden = !d; if (d) { el.textContent = fmtD(d[0]); el.dataset.day = d[0]; } el.classList.toggle("is-on", k === di); });
      const slots = (days[di] || days[0])[1];
      [...sc.querySelectorAll('.hx-slots [data-hx="slot"]')].forEach((el, k) => { const t = slots[k]; el.hidden = !t; if (t) { el.textContent = fmtT(t); el.dataset.slot = t; } el.classList.toggle("is-on", k === Math.min(si, slots.length - 1)); });
      const tzo = sc.querySelector('[data-hx-out="tz"]'); if (tzo) tzo.textContent = tz.split("/").pop().replace(/_/g, " ") + " time";
      when(sc);
    };
    const when = (sc) => {
      const day = sc.querySelector(".hx-days .is-on")?.textContent.split(" ")[0] || "Tue";
      const time = sc.querySelector(".hx-slots .is-on")?.textContent || "4:00 PM";
      const out = sc.querySelector('[data-hx-out="when"]'); if (out) out.textContent = `${day} ${time}`;
    };
    const books = all.filter((el) => el.classList.contains("hx-book"));
    if (books.length && user && slug) {
      const key = "sv:slots:" + tz;
      let cached = null; try { cached = JSON.parse(sessionStorage.getItem(key) || "null"); } catch (e) { cached = null; }
      const use = (data) => { days = Object.entries(data || {}).filter(([, v]) => v && v.length).slice(0, 4).map(([d, v]) => [d, v.map((x) => x.start)]); if (days.length) books.forEach((sc) => paint(sc)); else days = null; };
      if (cached && Date.now() - cached.t < 600000) use(cached.d);
      else {
        const d0 = new Date(), d1 = new Date(Date.now() + 14 * 864e5), iso = (d) => d.toISOString().slice(0, 10);
        fetch(`https://api.cal.com/v2/slots?username=${user}&eventTypeSlug=${slug}&start=${iso(d0)}&end=${iso(d1)}&timeZone=${encodeURIComponent(tz)}`, { headers: { "cal-api-version": "2024-09-04" }, signal: abort.signal })
          .then((r) => (r.ok ? r.json() : null)).then((j) => { if (abort.signal.aborted || !j || !j.data) return; try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: j.data })); } catch (e) { /* private mode */ } use(j.data); })
          .catch(() => {});
      }
    }

    const mo = new MutationObserver((ms) => ms.forEach((m) => { if (m.target.hasAttribute("data-on") && m.target.classList.contains("hx-canvas")) count(m.target); }));
    all.forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ["data-on"] }));

    const pickFrame = (f, sound) => {
      const box = f.parentElement, k = [...box.querySelectorAll('[data-hx="frame"]')].indexOf(f);
      if (k < 0 || box.style.getPropertyValue("--sel") === String(k)) return;
      box.style.setProperty("--sel", k);
      box.closest(".hx")?.classList.add("hx-user");
      const o = box.querySelector('[data-hx-out="screen"]'); if (o) o.textContent = String(k + 1);
      if (sound) feel.tick();
    };
    const click = (e) => {
      const it = e.target.closest?.(".hx [data-hx]");
      if (!it) return;
      const kind = it.dataset.hx;
      if (kind === "queue") return; // BoardLive handles its own queue
      e.preventDefault(); e.stopPropagation();
      const sc = it.closest(".hx");
      if (kind === "book") {
        const t = sc.querySelector(".hx-slots .is-on")?.dataset.slot;
        feel.tap();
        location.href = t ? `/book/?date=${t.slice(0, 10)}&slot=${encodeURIComponent(new Date(t).toISOString())}` : "/book/";
        return;
      }
      if (kind === "day" || kind === "slot") {
        sc.classList.add("hx-user");
        if (kind === "day" && days) {
          paint(sc, [...it.parentElement.children].indexOf(it), 0);
        } else {
          it.parentElement.querySelectorAll(":scope > span").forEach((s) => s.classList.toggle("is-on", s === it));
          when(sc);
        }
        const toast = sc.querySelector(".hx-toast");
        if (toast) { toast.classList.remove("is-new"); void toast.offsetWidth; toast.classList.add("is-new"); }
        feel.tick();
      } else if (kind === "frame") pickFrame(it, true);
    };
    const over = (e) => { const f = e.target.closest?.('.hx [data-hx="frame"]'); if (f) pickFrame(f, false); };
    document.addEventListener("click", click, true);
    if (finePointer()) document.addEventListener("pointerover", over, { passive: true });
    return () => { abort.abort(); io.disconnect(); mo.disconnect(); all.forEach(el => el.removeAttribute("data-on")); timers.forEach((r) => cancelAnimationFrame(r)); document.removeEventListener("click", click, true); document.removeEventListener("pointerover", over); };
  }, [pathname]);
  return null;
}
