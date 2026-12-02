# Insights article covers (owner, 2 Dec 2026)

Covers for Insights articles only (never Work). One calm photo per article, filtered into the house look in code.

For a new article `<slug>`:
1. Generate one photo with the Figma connector: `generate_image` in the file "samvllaco.com article cover photos"
   (fileKey `pu67WTFhi7EYrYB8DgywL0`), model `gpt-image-2.5-sunburst`, 2048x1152. Prompt pattern:
   "Wide photograph at night/dusk: <a calm place that fits the topic> ... No people, no text, no logos, no readable
   screens. Calm and quiet. The left third of the frame is darker and simple so a title can sit there. Photorealistic,
   16:9." Calm places (coast, city at night, empty office, library, harbor, observatory), never literal UI or faces.
   Pick a place no other article uses.
2. Download `image.url` and save it as `scripts/assets/cover-src/<slug>.webp` (quality 86).
3. `node scripts/cover.cjs '[["<slug>","<category>","<short cover title>"]]'` writes `public/writing/<slug>.png` and
   `public/og/writing-<slug>.jpg`; convert the PNG to WebP (quality 80) and delete the PNG.
4. Look at the cover: the words must read on the left. If the photo is busy or bright there, generate a new photo.
