"use client";
import { useEffect, useRef, useState } from "react";
import { play, toast, unlock, reducedMotion } from "../lib/delight";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

function burst() {
  if (reducedMotion()) return;
  const c = document.createElement("canvas");
  c.className = "dl-burst";
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  const colors = ["#62c1fd", "#f5f5f7", "#2f6bff", "#7c6cf2"];
  const parts = Array.from({ length: 70 }, (_, i) => ({
    x: c.width / 2,
    y: c.height * 0.38,
    vx: Math.cos((i / 70) * Math.PI * 2) * (3 + Math.random() * 6),
    vy: Math.sin((i / 70) * Math.PI * 2) * (3 + Math.random() * 6) - 3,
    s: 3 + Math.random() * 4,
    c: colors[i % colors.length],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const t = (now - t0) / 1400;
    g.clearRect(0, 0, c.width, c.height);
    if (t >= 1) return c.remove();
    g.globalAlpha = 1 - t;
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.22;
      g.fillStyle = p.c;
      g.fillRect(p.x, p.y, p.s, p.s);
    }
    requestAnimationFrame(frame);
  })(t0);
}

const WAVE = [0, 90, 160, 210, 240, 260, 275, 285];

// Global playful layer: toasts, quiet click sounds and three hidden secrets.
export default function Delight() {
  const [item, setItem] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    // Reveal [data-reveal] blocks when they scroll into view. New blocks are picked up too,
    // so sections still appear after moving between pages without a full reload.
    const show = (e) => {
      e.classList.add("is-shown");
      // Auto-tagged blocks drop the attribute once they have faded in, so their own hover styles work again.
      if (e.getAttribute("data-reveal") === "auto") setTimeout(() => { e.removeAttribute("data-reveal"); e.classList.remove("is-shown"); e.style.removeProperty("--rd"); }, 1700);
      else setTimeout(() => e.classList.add("rv-done"), 1700); // hand-marked blocks keep the attribute; only the clip comes off
    };
    // Checked on scroll (one frame at a time), not with an IntersectionObserver: a block rises out of a clip that
    // starts fully closed, and Chrome reports a fully clipped block as never intersecting; a scroll check also opens
    // blocks jumped past by an anchor or a restored scroll.
    const wait = new Set();
    let raf = 0;
    const check = () => { raf = 0; const line = innerHeight * 0.94; wait.forEach((e) => { if (!e.isConnected) { wait.delete(e); return; } if (e.getBoundingClientRect().top < line) { wait.delete(e); show(e); } }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    const io = { observe: (e) => { wait.add(e); on(); }, disconnect: () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); } };
    const seen = new WeakSet();
    // Blocks that fade in without being marked by hand. Only ones still below the fold are tagged,
    // so nothing already on screen flickers. Titles are not in the list: HeadReveal writes them in letter by letter,
    // and a second entrance on the same title made people wait twice (owner, 1 Dec 2026, /choreograph "do all").
    // Siblings follow on a wave whose gaps shrink (0, 90, 160, 210, 240...), never an even beat.
    const AUTO = "main section > p, main details, main .card, .eb article, .eb-steps > div, .eb-pages img, .eb-offer, .eb-author, .eb-faq > div, .eb-tools, .ab-wrap section, .trust, .hw-start > li, .hw-grid > li, .hw-steps > li, .fx-row, .pn-cards > li";
    const tag = () => {
      // Batch geometry reads before any attributes/styles are written. On
      // content-heavy pages, interleaving these forced repeated synchronous layouts.
      const candidates = [...document.querySelectorAll(AUTO)].filter(e =>
        !e.dataset.rv && !e.hasAttribute("data-reveal") && !e.closest("[data-reveal], [data-choreo], .site-footer, .site-header"));
      const positions = candidates.map(e => [e, e.getBoundingClientRect().top]);
      const fold = window.innerHeight * 0.92;
      positions.forEach(([e, top]) => {
        e.dataset.rv = "1";
        if (top < fold || e.closest("[data-reveal]")) return;
        const sibs = e.parentElement ? Array.from(e.parentElement.children).filter(c => c.matches(AUTO)) : [];
        e.style.setProperty("--rd", `${WAVE[Math.min(Math.max(sibs.indexOf(e), 0), WAVE.length - 1)]}ms`);
        e.setAttribute("data-reveal", "auto");
      });
    };
    const scan = () => { tag(); document.querySelectorAll("[data-reveal]:not(.is-shown)").forEach((e) => { if (!seen.has(e)) { seen.add(e); io.observe(e); } }); };
    scan();
    let scanFrame = 0;
    const selector = `${AUTO}, [data-reveal]`;
    const pending = new Set();
    // Counters, video status and animated headings mutate DOM too. Only
    // inspect newly inserted elements which could actually contain reveals.
    const mo = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(selector) || node.querySelector(selector)) pending.add(node);
      }
      if (!pending.size || scanFrame) return;
      scanFrame = requestAnimationFrame(() => {
        scanFrame = 0;
        const relevant = [...pending].some(node => node.isConnected);
        pending.clear();
        if (relevant) scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(scanFrame); pending.clear(); io.disconnect(); mo.disconnect(); };
  }, []);
  useEffect(() => {
    function onToast(e) {
      setItem({ ...e.detail, id: Date.now() });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setItem(null), 4200);
    }
    window.addEventListener("sv:toast", onToast);

    // Secret 1: the Konami code
    let pos = 0;
    function onKey(e) {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        burst();
        if (!unlock("konami", "Secret found: Old school", "You know the code. Two more are hidden.")) {
          toast("Old school", "Still works every time.");
          play("win");
        }
      }
    }
    window.addEventListener("keydown", onKey);

    // Secret 2: tap the logo five times
    let taps = 0;
    let tapTimer = null;
    function onClick(e) {
      const plate = e.target.closest && e.target.closest(".brand-me");
      if (plate) {
        taps += 1;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { taps = 0; }, 2500);
        if (taps >= 5) {
          taps = 0;
          plate.classList.remove("dl-spin");
          void plate.offsetWidth;
          plate.classList.add("dl-spin");
          if (!unlock("avatar", "Secret found: Persistent", "Five taps on the logo. You really wanted my attention.")) play("tick");
        }
        return;
      }
      // A header menu button plays its own open or close sound (MegaShell), so it skips the tick.
      if (e.target.closest && e.target.closest("a, button") && !e.target.closest(".mega-btn")) play("tick");
    }
    document.addEventListener("click", onClick);

    // Secret 3: for people who open the console
    try {
      window.sam = {
        hire() {
          unlock("console", "Secret found: Inspector", "You read the console. You and I would get along.");
          return "sam@samvllaco.com";
        },
      };
      console.log("%cHi, curious one.", "font: 600 16px system-ui; color: #62c1fd");
      console.log("Looking under the hood? Run sam.hire()");
    } catch {}

    return () => {
      window.removeEventListener("sv:toast", onToast);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="dl-toasts" aria-live="polite" aria-atomic="true">
      {item ? (
        <div className="dl-toast" key={item.id} role="status">
          <span className="dl-toast-title">{item.title}</span>
          {item.body ? <span className="dl-toast-body">{item.body}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
