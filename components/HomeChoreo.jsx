"use client";
import { useEffect } from "react";
import { reduced } from "../lib/motion";
import { measure, mutate } from "../lib/frame";

// Home page entrances, one choreography per section (owner, 1 Dec 2026: "/choreograph the full homepage each section").
// Each section enters on one beat, the moment its title reaches 90% of the screen (the same trigger as the title's
// line lift in HeadReveal): the title is the lead, the lede follows at 120ms, the content at 200ms with gaps that
// shrink item to item (a wave, never a metronome), the button lands last, decoration only fades. Containers that move
// on their own (the work carousel, the fixes panel, the review rows, the FAQ list) enter once as a block and carry
// their children. Words never fade: blocks rise out of a clip, so text keeps its contrast. Only sections still below
// the screen take part, nothing on screen ever hides; reduced motion shows everything at once.
const SECS = [
  { s: "section.wd", sup: ".wd-head > p", block: ".wl", cta: ".wd-all" },
  { s: "section.hw", sup: ".hw-head > p", block: ".hw-steps", cta: ".hw-go" },
  { s: "section.fixes", block: ".fx-frame" },
  { s: "section.bx-sec:not(.bx2)", sup: ".bx-lede", block: ".tm-wrap" },
  { s: "section.bx2", items: ".bx2-grid > .bx2-c" },
  { s: "section.solutions", sup: ".hres-head > p", items: ".solutions-grid > li" },
  { s: "section.engagements", sup: "header > p", items: ".engagement-grid > article" },
  { s: "section.hres:not(.solutions)", sup: ".hres-head > p", items: ".hres-grid > li" },
  { s: "section.tw", sup: ".tw-copy > p", cta: ".tw-go", block: ".tw-card" },
  { s: "section.faq", block: ".faq-card", items: ".faq-list" },
];
// Item delays after the content beat: the gaps shrink (90, 70, 50, 30...), so the group reads as one wave.
const WAVE = [0, 90, 160, 210, 240, 260, 275, 285];

export default function HomeChoreo() {
  useEffect(() => {
    const root = document.querySelector("[data-choreo]");
    if (!root || reduced()) return undefined;
    // One beat per section: the moment its title reaches 90% of the screen, the section gets data-ch-go and every part
    // runs on its own delay. An attribute, not a class: React rewrites className when a section re-renders (What I do
    // does as it comes into view), which wiped the beat and blanked the section until the clips came off (owner,
    // 1 Dec 2026: "this screen goes blank then appears"). Once all have landed the clips come off, so shadows, glows and hovers are untouched.
    const timers = new Set();
    const clearMarks = sec => sec.querySelectorAll("[data-ch]").forEach(el => { el.removeAttribute("data-ch"); el.style.removeProperty("--chd"); });
    const go = (sec) => {
      if (sec.hasAttribute("data-ch-go")) return;
      sec.setAttribute("data-ch-go", "");
      const timer = setTimeout(() => { clearMarks(sec); timers.delete(timer); }, 1600);
      timers.add(timer);
    };
    const wait = [];
    const mark = (el, kind, d) => { el.setAttribute("data-ch", kind); el.style.setProperty("--chd", `${d}ms`); };
    // All positions are read before any mark is written: a read after a write forced a layout per section on load (speed pass, 6 Dec 2026),
    // and in the frame every other load-time measure shares (lib/frame.js, 11 Dec 2026).
    let gone = false;
    measure(() => { if (gone) return;
    const found = SECS.map((c) => {
      const sec = root.querySelector(c.s);
      if (!sec) return null;
      const h = sec.querySelector("h2") || sec;
      // The title's own top is read here, in the same batch as the section's, so the scroll check below never has to
      // measure (plan 004, 19 Dec 2026). Reading it inside the mutate pass would be a read after a write.
      return [c, sec, sec.getBoundingClientRect().top, h, h.getBoundingClientRect().top + scrollY];
    }).filter(Boolean);
    mutate(() => { if (gone) return; found.forEach(([c, sec, top, h, hTop]) => {
      if (top < innerHeight) return;
      let t = 200;
      if (c.lead) { const l = sec.querySelector(c.lead); if (l) mark(l, "lead", 0); }
      if (c.sup) sec.querySelectorAll(c.sup).forEach((el) => mark(el, "sup", 120));
      if (c.block) sec.querySelectorAll(c.block).forEach((el) => mark(el, "item", 200));
      if (c.items) {
        const list = [...sec.querySelectorAll(c.items)];
        list.forEach((el, i) => mark(el, "item", (c.block ? 260 : 200) + WAVE[Math.min(i, WAVE.length - 1)]));
        t = (c.block ? 260 : 200) + WAVE[Math.min(list.length - 1, WAVE.length - 1)];
      }
      if (c.cta) sec.querySelectorAll(c.cta).forEach((el) => mark(el, "cta", Math.min(t + 80, 420)));
      wait.push([sec, h, hTop]);
    }); on(); }); });
    // Checked on scroll (inside one frame), not with an observer: a jump past a section (an anchor, a restored scroll,
    // a fast fling) must still open it, and an observer never reports a title that skips from below to above the screen.
    // Each title's position is held as a document top and compared against scrollY, so a scroll frame reads no layout
    // at all (plan 004, 19 Dec 2026). It used to call getBoundingClientRect once per waiting section per frame, which
    // forced a layout each time. The tops are taken again whenever anything above them can have moved.
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = scrollY, line = innerHeight * 0.9;
      for (let i = wait.length - 1; i >= 0; i--) if (wait[i][2] - y < line) { go(wait[i][0]); wait.splice(i, 1); }
      if (!wait.length) { removeEventListener("scroll", on); ro?.disconnect(); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    const remeasure = () => {
      if (gone || !wait.length) return;
      const y = scrollY;
      for (const w of wait) w[2] = w[1].getBoundingClientRect().top + y;
      on();
    };
    addEventListener("scroll", on, { passive: true });
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(remeasure) : null;
    ro?.observe(root);
    const revealFocus = e => {
      const sec = e.target.closest?.("section");
      if (!sec || !root.contains(sec)) return;
      go(sec);
      clearMarks(sec);
    };
    root.addEventListener("focusin", revealFocus);
    addEventListener("resize", remeasure, { passive: true });
    return () => {
      gone = true;
      ro?.disconnect();
      removeEventListener("scroll", on);
      removeEventListener("resize", remeasure);
      root.removeEventListener("focusin", revealFocus);
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      clearMarks(root);
    };
  }, []);
  return null;
}
