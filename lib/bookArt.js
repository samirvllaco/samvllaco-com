// The ebook drawn in the Spectral Chrome material of the free-tool thumbnails (owner Loom, 15 Dec 2026: "we need to
// have the book the same style as the other 3D elements"). The markup lives in this .js module rather than in a .jsx
// file so the material's own gradient stops stay with the art. Static, authored here, never anything a visitor typed.
export const BOOK_SVG = `<defs>
<linearGradient id="bkt-rim" x1="0" y1=".05" x2="1" y2=".9"><stop stop-color="#42454c"/><stop offset=".16" stop-color="#9ca1aa"/><stop offset=".31" stop-color="#fafbfc"/><stop offset=".35" stop-color="#f8f9fa"/><stop offset=".36" stop-color="#78dcff"/><stop offset=".37" stop-color="#3d5cff"/><stop offset=".38" stop-color="#ff7ab8"/><stop offset=".39" stop-color="#fafbfc"/><stop offset=".44" stop-color="#34373f"/><stop offset=".62" stop-color="#717680"/><stop offset=".77" stop-color="#e1e4e8"/><stop offset=".84" stop-color="#f7f7f8"/><stop offset=".88" stop-color="#747982"/><stop offset="1" stop-color="#35373e"/></linearGradient>
<linearGradient id="bkt-side" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#60636b"/><stop offset=".28" stop-color="#25272c"/><stop offset=".72" stop-color="#111216"/><stop offset="1" stop-color="#666a72"/></linearGradient>
<linearGradient id="bkt-face" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="#3e4148" stop-opacity=".91"/><stop offset=".26" stop-color="#222429" stop-opacity=".96"/><stop offset=".5" stop-color="#111216" stop-opacity=".97"/><stop offset=".78" stop-color="#17191d" stop-opacity=".93"/><stop offset="1" stop-color="#383b42" stop-opacity=".94"/></linearGradient>
<linearGradient id="bkt-sheen" x1="0" y1="0" x2="1" y2=".7"><stop stop-color="#ffffff" stop-opacity=".26"/><stop offset=".22" stop-color="#ffffff" stop-opacity=".04"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset=".86" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/></linearGradient>
<linearGradient id="bkt-needle" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#ffffff"/><stop offset=".32" stop-color="#a8adb7"/><stop offset=".6" stop-color="#393d45"/><stop offset="1" stop-color="#969ba5"/></linearGradient>
<linearGradient id="bkt-pages" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#1a1c20"/><stop offset=".3" stop-color="#5e626a"/><stop offset=".55" stop-color="#15171a"/><stop offset=".78" stop-color="#6b6f78"/><stop offset="1" stop-color="#2a2d33"/></linearGradient>
<filter id="bkt-shadow" x="-.4" y="-.8" width="1.8" height="2.6"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<ellipse cx="400" cy="392" rx="148" ry="21" fill="#000" opacity=".3" filter="url(#bkt-shadow)"/>
<g transform="translate(400 250) rotate(-9) scale(1.1) translate(-124 -156)">
  <!-- back cover and board, a single step down-right so it reads as one solid book -->
  <path d="M34 10 H216 Q230 10 230 24 V300 Q230 314 216 314 H34 Q22 314 22 300 V24 Q22 10 34 10 Z" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- the page edges, a tight band on the fore edge -->
  <g>
    <path d="M206 6 H222 Q232 6 232 18 V296 Q232 308 222 308 H206 Z" fill="url(#bkt-pages)" stroke="url(#bkt-rim)" stroke-width="1.1" stroke-linejoin="round" transform="translate(-4 -4)"/>
    <path d="M205 32 H229" stroke="#8d929b" stroke-width="1" opacity=".5"/>
    <path d="M205 88 H229" stroke="#8d929b" stroke-width="1" opacity=".42"/>
    <path d="M205 156 H229" stroke="#8d929b" stroke-width="1" opacity=".42"/>
    <path d="M205 224 H229" stroke="#8d929b" stroke-width="1" opacity=".42"/>
    <path d="M205 278 H229" stroke="#8d929b" stroke-width="1" opacity=".5"/>
  </g>
  <!-- the leaf you see when the cover swings open -->
  <g class="bkt-pg">
    <path d="M34 6 H204 Q216 6 216 18 V292 Q216 304 204 304 H34 Z" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="58" y="56" width="126" height="9" rx="4.5" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width=".9"/>
    <rect x="58" y="90" width="126" height="9" rx="4.5" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width=".9"/>
    <rect x="58" y="124" width="92" height="9" rx="4.5" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width=".9"/>
    <rect x="58" y="176" width="126" height="9" rx="4.5" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width=".9"/>
    <rect x="58" y="210" width="106" height="9" rx="4.5" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width=".9"/>
  </g>
  <!-- front cover -->
  <g class="bkt-cv">
    <path d="M32 0 H206 Q220 0 220 14 V290 Q220 304 206 304 H32 Z" fill="url(#bkt-face)" stroke="url(#bkt-rim)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M32 0 H206 Q220 0 220 14 V290 Q220 304 206 304 H32 Z" fill="url(#bkt-sheen)"/>
    <g class="bkt-ink">
    <rect x="58" y="42" width="62" height="26" rx="13" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.4"/>
    <rect x="58" y="108" width="134" height="14" rx="7" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.2"/>
    <rect x="58" y="140" width="134" height="14" rx="7" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.2"/>
    <rect x="58" y="172" width="88" height="14" rx="7" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.2"/>
    <circle cx="72" cy="254" r="14" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1.6"/>
    <rect x="98" y="248" width="66" height="11" rx="5.5" fill="url(#bkt-side)" stroke="url(#bkt-rim)" stroke-width="1"/>
    </g>
  </g>
  <!-- spine, rounded and lit, holding the cover -->
  <path d="M34 0 V304 H18 Q0 304 0 284 V20 Q0 0 18 0 Z" fill="url(#bkt-needle)" stroke="url(#bkt-rim)" stroke-width="1.8" stroke-linejoin="round"/>
  <rect x="10" y="30" width="13" height="244" rx="6.5" fill="url(#bkt-face)" opacity=".86"/>
  <path d="M34 2 V302" stroke="url(#bkt-rim)" stroke-width="1.2" opacity=".7"/>
</g>
`;
