// Hairline check (owner, 1 Dec 2026): every wide 1px line has the same gap to the content above and below it.
// Usage, with the local server on 4173: NODE_PATH=$(npm root -g) node scripts/hairlines.cjs /,/work/,/about/ 390
// Lines that touch a card or frame edge (gap 0 or 1) are framed cards, not dividers, and are fine.
// For every wide hairline: gap from content above to the line vs gap from the line to content below.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const w = +(process.argv[3] || 390);
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const u of process.argv[2].split(',')) {
    await p.goto('http://localhost:4173' + u, { waitUntil: 'load' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); });
    await p.waitForTimeout(600);
    const out = await p.evaluate(() => {
      const vw = innerWidth, sy = scrollY;
      const vis = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .05; };
      const leaves = [...document.querySelectorAll('main *, footer *')].filter(e => {
        if (!vis(e)) return false; const r = e.getBoundingClientRect(); if (r.height < 4 || r.width < 4) return false;
        if (/^(IMG|SVG|svg|BUTTON|INPUT|TEXTAREA|VIDEO|CANVAS|PICTURE)$/.test(e.tagName)) return true;
        const s = getComputedStyle(e); if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.boxShadow !== 'none') return true;
        return [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      }).map(e => { const r = e.getBoundingClientRect(); return { e, t: r.top + sy, b: r.bottom + sy, l: r.left, r: r.right }; });
      const res = [];
      for (const e of document.querySelectorAll('main *, footer, footer *')) {
        if (!vis(e)) continue; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); if (r.width < vw * .5 || r.height === 0) continue;
        const bi = s.borderImageSource !== 'none';
        for (const side of ['top', 'bottom']) {
          const bw = parseFloat(s['border' + side[0].toUpperCase() + side.slice(1) + 'Width']);
          const bc = s['border' + side[0].toUpperCase() + side.slice(1) + 'Color'];
          if (!(bw >= 1 && bw <= 2) || (!bi && /rgba\(0, 0, 0, 0\)/.test(bc))) continue;
          const y = side === 'top' ? r.top + sy : r.bottom + sy;
          const ov = x => x.r > r.left && x.l < r.right && !e.contains(x.e) === false ? true : x.r > r.left && x.l < r.right;
          const above = leaves.filter(x => x.b <= y + .5 && ov(x)).reduce((m, x) => Math.max(m, x.b), -1e9);
          const below = leaves.filter(x => x.t >= y - .5 && ov(x)).reduce((m, x) => Math.min(m, x.t), 1e9);
          const ga = Math.round(y - above), gb = Math.round(below - y - bw);
          if (ga > 400 || gb > 400 || ga < 0 || gb < 0) continue;
          if (Math.abs(ga - gb) > 4) res.push(`${side} ${e.tagName}.${String(e.className).slice(0, 50)} y=${Math.round(y)} above=${ga} below=${gb}`);
        }
      }
      return res;
    });
    console.log('\n' + u + ' (' + w + ')'); out.forEach(x => console.log('  ' + x));
  }
  await b.close();
})();
