// Article covers are 1400x788 but the cards show them at 112 to 640 CSS px, so every list downloaded a full
// hero image per card (930 KB on /writing/, 14 Dec 2026). This writes a 320 and a 640 wide copy beside each
// cover; the grids pick one with srcset. Run after adding an article: node scripts/cover-sizes.cjs
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const dir = path.join(__dirname, "..", "public", "writing");
(async () => {
  let made = 0, saved = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".webp") || /-(320|640)\.webp$/.test(f)) continue;
    const src = path.join(dir, f);
    const meta = await sharp(src).metadata();
    if (meta.width < 800) continue;
    for (const w of [320, 640]) {
      const out = src.replace(/\.webp$/, `-${w}.webp`);
      if (fs.existsSync(out)) continue;
      await sharp(src).resize({ width: w }).webp({ quality: 74, effort: 6 }).toFile(out);
      made++; saved += fs.statSync(src).size - fs.statSync(out).size;
    }
  }
  console.log(`cover sizes: ${made} files written`);
})();
