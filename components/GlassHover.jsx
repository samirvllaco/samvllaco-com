"use client";
import { useEffect } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { finePointer, reduced } from "../lib/motion";

// Glass pictures act on hover (owner, 10 Dec 2026: "I want all of this 3D illustrations animated in hover ... show your
// motion design skills fully"). Each picture on the "What do you need to solve?" cards is an inline SVG with a group per
// part (scripts/glass-inline.py), and plays what its card promises while the pointer is on the card: the lens checks the
// results, the screens lift apart, the pencil writes the three lines, the code types in, builds and ships. Leaving eases every part
// home in 0.3 s, from wherever it is. Parts only move; no colour, blur or glow is added (3D glass rule, DESIGN.md).
// Mouse only, and nothing moves with reduced motion. GSAP loads on the first hover.
const HOME = { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1, strokeDashoffset: 0 };

function build(g, svg) {
  const q = (s) => svg.querySelectorAll(s), tl = g.timeline({ paused: true }), spring = "back.out(1.8)", glide = "power2.inOut";
  g.set(q(".ga-part, .ga-tile, .ga-fold, .ga-shadow, .ga-key"), { transformOrigin: "50% 50%" });
  tl.to(q(".ga-shadow"), { scaleX: .9, opacity: .7, duration: .5, ease: "power2.out" }, 0);
  if (svg.classList.contains("ga-au")) { // audit: the stack opens, the lens checks each result in turn
    g.set(q(".ga-glint"), { strokeDasharray: 1 });
    tl.to(q(".ga-a1"), { y: 12, duration: .55, ease: spring }, 0).to(q(".ga-a3"), { y: -12, duration: .55, ease: spring }, .04)
      .to(q(".ga-lens"), { x: -212, y: 14, rotation: -9, duration: .8, ease: glide }, .08)
      .fromTo(q(".ga-glint"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: "power2.out" }, .5)
      .to(q(".ga-tile1"), { y: 4, duration: .12, ease: "power1.in", yoyo: true, repeat: 1 }, .9)
      .to(q(".ga-lens"), { x: -118, y: -8, rotation: -3, duration: .6, ease: glide }, 1.25)
      .to(q(".ga-tile2"), { y: 4, duration: .12, ease: "power1.in", yoyo: true, repeat: 1 }, 1.85)
      .to(q(".ga-lens"), { x: 0, y: -12, rotation: 0, duration: .8, ease: glide }, 2.2)
      .to(q(".ga-lens"), { x: -212, y: 14, rotation: -9, duration: .9, ease: glide }, 3.3);
    tl.call(() => tl.time(.88), null, 4.2); // keep checking: back to the first result without replaying the opening
  } else if (svg.classList.contains("ga-ln")) { // the lens alone: it searches left and right, the glint runs round the rim
    g.set(q(".ga-glint"), { strokeDasharray: 1 });
    tl.to(q(".ga-lens"), { x: -96, y: 10, rotation: -10, duration: .7, ease: glide }, 0)
      .fromTo(q(".ga-glint"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: "power2.out", immediateRender: false }, .35)
      .to(q(".ga-lens"), { x: 84, y: -6, rotation: 8, duration: 1.1, ease: glide }, .9)
      .fromTo(q(".ga-glint"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: "power2.out", immediateRender: false }, 1.6)
      .to(q(".ga-lens"), { x: -96, y: 10, rotation: -10, duration: 1.1, ease: glide }, 2.2).call(() => tl.time(.9), null, 3.3);
  } else if (svg.classList.contains("ga-pn")) { // next feature: three screens lift apart, light runs up through them
    tl.to(q(".ga-p1"), { y: 22, duration: .6, ease: spring }, 0).to(q(".ga-p2"), { y: -2, duration: .6, ease: spring }, .05).to(q(".ga-p3"), { y: -26, duration: .6, ease: spring }, .1)
      .fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .25, duration: .28, ease: "power1.inOut", yoyo: true, repeat: 1, stagger: .12 }, .5)
      .to(q(".ga-p1 .ga-in"), { y: 5, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, .6)
      .to(q(".ga-p2 .ga-in"), { y: -4, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, .75)
      .to(q(".ga-p3 .ga-in"), { y: -6, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, .9);
  } else if (svg.classList.contains("ga-dm")) { // consistent UI: the pencil writes the three rules
    const pen = q(".ga-pen"), w = (n, a, b, at) => { // one line: tip to its start, then along it while the line draws
      tl.to(pen, { x: a[0], y: a[1], duration: .34, ease: glide }, at).to(pen, { x: b[0], y: b[1], duration: .46, ease: "power1.inOut" }, at + .34)
        .fromTo(q(".ga-line" + n), { scaleX: 0 }, { scaleX: 1, duration: .46, ease: "power1.inOut", immediateRender: false }, at + .34); };
    g.set(q(".ga-line"), { transformOrigin: "0% 50%" }); g.set(q(".ga-fold"), { transformOrigin: "0% 100%" });
    tl.to(pen, { rotation: 45, svgOrigin: "468 398", duration: .5, ease: glide }, .3) // leans into the page as a hand does; pivots on the tip
      .to(q(".ga-page"), { rotation: -2, x: -6, duration: .5, ease: spring }, 0).to(q(".ga-fold"), { rotation: -9, duration: .18, ease: "power1.out", yoyo: true, repeat: 1 }, .1)
      .set(q(".ga-line"), { scaleX: 0 }, .3);
    w(1, [-163, -196], [-28, -225], .3); w(2, [-153, -150], [-18, -179], 1.12); w(3, [-143, -104], [-9, -133], 1.94);
    tl.to(pen, { x: 0, y: 0, rotation: 0, duration: .6, ease: glide }, 2.8).to(pen, { rotation: 45, duration: .4, ease: glide }, 4.2)
      .to(q(".ga-line"), { opacity: 0, duration: .3, ease: "power1.in" }, 4.2).set(q(".ga-line"), { scaleX: 0, opacity: 1 }, 4.55).call(() => tl.time(.3), null, 4.6); // write them again
  } else if (svg.classList.contains("ga-ss")) { // slop score: the dial lifts and the needle swings up to a good score, then keeps reading
    tl.to(q(".ga-dial"), { y: -10, duration: .55, ease: spring }, 0)
      .to(q(".ga-needle"), { rotation: 206, svgOrigin: "0 0", duration: 1.1, ease: "back.out(1.4)" }, .15)
      .fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .25, duration: .28, ease: "power1.inOut", yoyo: true, repeat: 1 }, .9)
      .to(q(".ga-needle"), { rotation: 198, svgOrigin: "0 0", duration: .9, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1.3);
  } else if (svg.classList.contains("ga-cc")) { // contrast: the two discs part, then cross over each other and back
    tl.to(q(".ga-c1"), { x: -36, y: -6, duration: .55, ease: spring }, 0).to(q(".ga-c2"), { x: 36, y: 6, duration: .55, ease: spring }, .04)
      .to(q(".ga-c1"), { x: 52, y: 10, duration: 1.2, ease: glide }, .9).to(q(".ga-c2"), { x: -52, y: -10, duration: 1.2, ease: glide }, .9)
      .fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .25, duration: .3, ease: "power1.inOut", yoyo: true, repeat: 1, stagger: .1 }, 1.35)
      .to(q(".ga-c1"), { x: -36, y: -6, duration: 1.2, ease: glide }, 2.5).to(q(".ga-c2"), { x: 36, y: 6, duration: 1.2, ease: glide }, 2.5).call(() => tl.time(.9), null, 3.7);
  } else if (svg.classList.contains("ga-dc")) { // cost calculator: three keys press, the screen answers, the coins stack up
    const key = (n, at) => tl.to(q(".ga-key" + n), { y: 3, duration: .09, ease: "power1.in", yoyo: true, repeat: 1 }, at);
    tl.to(q(".ga-calc"), { y: -6, rotation: -1.5, duration: .5, ease: spring }, 0);
    key(1, .35); key(5, .6); key(9, .85);
    tl.fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .2, duration: .22, ease: "power1.inOut", yoyo: true, repeat: 1 }, 1.05)
      .to(q(".ga-coin3"), { y: -30, duration: .5, ease: spring }, 1.15).to(q(".ga-coin2"), { y: -15, duration: .5, ease: spring }, 1.22)
      .to(q(".ga-coin3 .ga-in"), { y: -5, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1.7)
      .to(q(".ga-coin2 .ga-in"), { y: -3, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1.8);
  } else if (svg.classList.contains("ga-gc")) { // marketing: the three cards fan out and each headline draws
    g.set(q(".ga-line"), { transformOrigin: "0% 50%" });
    tl.to(q(".ga-g1"), { x: -38, y: 12, rotation: -5, duration: .6, ease: spring }, 0).to(q(".ga-g2"), { y: -4, duration: .6, ease: spring }, .05).to(q(".ga-g3"), { x: 38, y: -20, rotation: 5, duration: .6, ease: spring }, .1)
      .fromTo(q(".ga-line"), { scaleX: 0 }, { scaleX: 1, duration: .45, ease: "power2.out", stagger: .14, immediateRender: false }, .35)
      .fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .25, duration: .28, ease: "power1.inOut", yoyo: true, repeat: 1, stagger: .12 }, .7)
      .to(q(".ga-g1 .ga-in"), { y: 4, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1)
      .to(q(".ga-g3 .ga-in"), { y: -5, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1.15);
  } else if (svg.classList.contains("ga-sl")) { // design to launch: the code types in, compiles, the key is pressed and it ships
    const code = q(".ga-code"), top = q(".ga-top"), slab = q(".ga-slab"), b = (n) => q(".ga-b" + n);
    g.set(code, { strokeDasharray: "1 1.2" }); g.set(q(".ga-glyph"), { transformOrigin: "50% 50%" });
    tl.to(slab, { y: -14, rotation: -2, duration: .6, ease: spring }, 0)
      .to(code, { strokeDashoffset: 1.05, duration: .16, ease: "power1.in" }, 0); // the old code clears
    [1, 2, 3].forEach((n, i) => tl.to(b(n).length ? b(n)[0].children : [], { strokeDashoffset: 0, duration: .3, ease: "power2.out" }, .22 + i * .18) // < / > typed one by one
      .to(top, { y: 2.5, duration: .07, ease: "power1.in", yoyo: true, repeat: 1 }, .22 + i * .18)); // each keystroke taps the face
    tl.to(b(1), { x: -18, duration: .4, ease: spring }, .95).to(b(3), { x: 18, duration: .4, ease: spring }, .99) // the brackets open
      .to(b(2), { rotation: 180, duration: .7, ease: glide }, 1) // the slash turns once between them: building
      .to(b(1), { x: 0, duration: .14, ease: "power2.in" }, 1.72).to(b(3), { x: 0, duration: .14, ease: "power2.in" }, 1.72) // they snap shut
      .to(top, { y: 11, duration: .14, ease: "power2.in" }, 1.74) // and the face presses into its side: shipped
      .to(q(".ga-shadow"), { scaleX: 1, opacity: 1, duration: .14, ease: "power2.in" }, 1.74)
      .to(top, { y: 0, duration: .5, ease: "back.out(3)" }, 1.9)
      .to(slab, { y: -30, rotation: 1.5, duration: .38, ease: "power2.out" }, 1.9) // the slab hops off the press
      .to(q(".ga-shadow"), { scaleX: .8, opacity: .55, duration: .38, ease: "power2.out" }, 1.9)
      .fromTo(q(".ga-sheen"), { opacity: 1 }, { opacity: .2, duration: .26, ease: "power1.inOut", yoyo: true, repeat: 1, immediateRender: false }, 1.92)
      .to(slab, { y: -14, rotation: -2, duration: .6, ease: "back.out(2.2)" }, 2.28)
      .to(q(".ga-shadow"), { scaleX: .9, opacity: .7, duration: .6, ease: "power2.out" }, 2.28)
      .to(q(".ga-slab .ga-in"), { y: -5, duration: .9, ease: "sine.inOut", yoyo: true, repeat: 1 }, 2.9) // it floats a beat
      .set(b(2), { rotation: 0 }, 4.7).call(() => tl.time(.95), null, 4.72); // then builds and ships again, without retyping
  }
  return tl;
}

export default function GlassHover() {
  useEffect(() => {
    if (!finePointer() || reduced() || window.__gaHover) return; // one listener per page, however many sections mount it
    window.__gaHover = true;
    let g = null; const tls = new WeakMap(), home = new WeakMap();
    const card = (e) => e.pointerType === "mouse" ? e.target.closest?.(".engagement-card, [data-ga-card]") : null;
    const over = (e) => { const c = card(e), svg = c?.querySelector(".ga"); if (!svg || c.contains(e.relatedTarget)) return;
      c.dataset.ga = "1";
      loadGsap().then((x) => { g = x; if (c.dataset.ga !== "1") return; let tl = tls.get(svg); if (!tl) tls.set(svg, tl = build(g, svg)); home.get(svg)?.kill(); tl.restart(); }); };
    const out = (e) => { const c = card(e), svg = c?.querySelector(".ga"); if (!svg || c.contains(e.relatedTarget)) return;
      c.dataset.ga = "0"; const tl = tls.get(svg); if (!g || !tl) return;
      tl.pause(); home.set(svg, g.to(svg.querySelectorAll(".ga-part, .ga-in, .ga-tile, .ga-line, .ga-fold, .ga-shadow, .ga-glint, .ga-code, .ga-sheen, .ga-needle, .ga-key, .ga-top, .ga-glyph"), { ...HOME, duration: .3, ease: "power2.out" })); };
    document.addEventListener("pointerover", over); document.addEventListener("pointerout", out);
    return () => { window.__gaHover = false; document.removeEventListener("pointerover", over); document.removeEventListener("pointerout", out); };
  }, []);
  return null;
}
