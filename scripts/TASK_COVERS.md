# Insights article covers (owner, 2 Dec 2026)

Covers for Insights articles only (never Work). One calm photo per article, filtered into the house look in code.

For a new article `<slug>`:
1. Generate one photo with the Figma connector: `generate_image` in the file "samvllaco.com article cover photos"
   (fileKey `pu67WTFhi7EYrYB8DgywL0`), model `gpt-image-2.5-sunburst`, 2048x1152. Prompt pattern:
   "Wide photograph, night, moody: <a scene that shows what the article is about> ... Screens show abstract app
   interfaces with no readable text. No logos, no people. The left third of the frame is darker and simple so a title
   can sit there. Photorealistic, 16:9." The photo must show the topic (owner, 2 Dec 2026: "your thumbnails don't
   reflect what's in the text, you are showing mountains while we talk about AI"): a dashboard on a monitor for a
   dashboard story, an AI app on a phone for AI UX, a braille display for accessibility, a calculator and invoice for
   pricing. Never a landscape that has nothing to do with the story. Vary the scene from the other covers.
2. Download `image.url` and save it as `scripts/assets/cover-src/<slug>.webp` (quality 86).
3. `node scripts/cover.cjs '[["<slug>","<category>","<short cover title>"]]'` writes `public/writing/<slug>.png` and
   `public/og/writing-<slug>.jpg`; convert the PNG to WebP (quality 80) and delete the PNG.
4. Look at the cover: the words must read on the left. If the photo is busy or bright there, generate a new photo.

Second image in the article (owner's Loom, 3 Dec 2026: "one more image per article"):
5. Generate a second photo the same way, a different scene of the same topic (no dark left third needed), save it as
   `scripts/assets/inline-src/<slug>.webp`, then
   `python3 scripts/cover-photo.py scripts/assets/inline-src/<slug>.webp /tmp/<slug>.png 1400 788 nofade` and save the
   PNG as `public/writing/<slug>-2.webp` (quality 80).
6. Add `"<slug>": "<alt: what the photo shows>"` to `lib/inlinePhotos.js`. The page puts it before the second section.
