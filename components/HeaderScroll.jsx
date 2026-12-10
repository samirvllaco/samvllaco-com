"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

let remeasure = () => {};

// Marks the page as scrolled so the header can collapse into floating pills.
// is-up is set on every frame from the last direction and the position (owner, 4 Dec 2026: "sometimes navigation gets
// stuck and has no correct bottom rule"): a fast scroll back to the top kept is-up at y 0, so the header was measured
// with its top note folded (105 instead of 113) and its bottom line sat 8px off the rails.
export default function HeaderScroll() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0, on = null, end = null, dark = null, lastY = window.scrollY, down = null;
    // Reads first, writes after (speed pass, 6 Dec 2026): a class toggled on <html> and a layout read in the same frame forced a
    // full style recalculation each time, about 1 s of main thread on a throttled phone at load.
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      let d = false;
      for (const el of document.querySelectorAll(".site-footer, .book-band, .dark-island")) { const r = el.getBoundingClientRect(); if (r.top <= 64 && r.bottom > 40 && r.width > window.innerWidth * .8) { d = true; break; } }
      const e = window.innerHeight + y >= document.documentElement.scrollHeight - 220;
      if (Math.abs(y - lastY) > 6) { const dn = y > lastY && y > 90; if (dn !== down) { down = dn; root.classList.toggle("is-down", dn); } lastY = y; }
      root.classList.toggle("is-up", down === false && y > 0);
      const v = y > (on ? 40 : 90);
      if (v !== on) { on = v; root.classList.toggle("is-scrolled", v); if (!v) measure(); }
      if (d !== dark) { dark = d; root.classList.toggle("on-dark", d); }
      if (e !== end) { end = e; root.classList.toggle("is-end", e); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    // The header keeps the height it had at load while it collapses into pills, so the page under it never moves
    // (CLS fix, 28 Nov 2026: the top note and the row shrinking by 43px counted as a layout shift on every page).
    // Layout shift audit (2 Dec 2026): the header's box now keeps this height at the top of the page too, so the top note
    // folding back in and the row widening when you return to the top no longer push the page (main moved 8px each time).
    // Measured while the page is at the top, again once the fonts are in, and on resize.
    const hd = document.querySelector(".site-header");
    const brand = hd?.querySelector(".brand-me");
    const row = hd?.querySelector(".head-row");
    let hoverT = 0;
    const navEnter = e => { if (e.pointerType !== "mouse" || !matchMedia("(min-width: 1261px)").matches) return; clearTimeout(hoverT); root.classList.add("nav-hover"); };
    const navLeave = () => { clearTimeout(hoverT); hoverT = setTimeout(() => { if (!row?.matches(":hover")) root.classList.remove("nav-hover"); }, 300); };
    row?.addEventListener("pointerenter", navEnter);
    row?.addEventListener("pointerleave", navLeave);
    const playBrand = () => { if (brand) brand.dataset.brandPlay = brand.dataset.brandPlay === "a" ? "b" : "a"; };
    const hoverBrand = (e) => { if (e.pointerType !== "touch") playBrand(); };
    const focusBrand = () => { if (brand?.matches(":focus-visible")) playBrand(); };
    brand?.addEventListener("pointerenter", hoverBrand);
    brand?.addEventListener("focus", focusBrand);

    // One measurement per frame however many callers ask (mount, fonts, resize, page change, back to top). Under 1261px the header
    // is not pinned to --head-h, so it is read as it is; above, the pin is lifted for the read only. --head-h is written only when it changes.
    let mRaf = 0;
    const read = () => {
      mRaf = 0;
      if (!hd || root.classList.contains("is-scrolled")) return;
      const pinned = matchMedia("(min-width: 1261px)").matches;
      if (pinned) root.classList.add("head-measure");
      const h = `${hd.offsetHeight}px`;
      if (pinned) root.classList.remove("head-measure");
      // Compared with the CSS default too (:root --head-h), so a header at its usual height writes nothing on load.
      if ((root.style.getPropertyValue("--head-h") || getComputedStyle(root).getPropertyValue("--head-h").trim()) !== h) root.style.setProperty("--head-h", h);
    };
    const measure = () => { if (!mRaf) mRaf = requestAnimationFrame(read); };
    remeasure = measure;
    if (document.fonts) document.fonts.ready.then(measure); else measure();
    let rz = 0;
    const onResize = () => { clearTimeout(rz); rz = setTimeout(measure, 150); };
    window.addEventListener("resize", onResize);
    update();
    // Ambient motion (cycling icons, rotating badges, marquees) waits for the first interaction,
    // so the first screen stays still while it loads.
    const live = () => { root.classList.add("is-live"); ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((e) => window.removeEventListener(e, live)); };
    if (window.scrollY > 0) live(); else ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((e) => window.addEventListener(e, live, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(mRaf); clearTimeout(hoverT); row?.removeEventListener("pointerenter", navEnter); row?.removeEventListener("pointerleave", navLeave); root.classList.remove("nav-hover"); brand?.removeEventListener("pointerenter", hoverBrand); brand?.removeEventListener("focus", focusBrand); remeasure = () => {}; window.removeEventListener("resize", onResize); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); root.classList.remove("is-scrolled", "is-down", "is-up"); };
  }, []);
  // A page can change what the header shows (the Slop Score result hides the nav and the top note), so the kept height
  // is measured again on every page change; it carried the short result header to the next page (owner, 2 Dec 2026:
  // "fix bug here", the header line cutting through the nav on /slop-score/ after the result page).
  useEffect(() => { const id = requestAnimationFrame(() => remeasure()); return () => cancelAnimationFrame(id); }, [path]);
  return null;
}
