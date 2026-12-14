// Covers are written at 1400 wide, and scripts/cover-sizes.cjs writes a 640 and a 320 beside each one. A card
// asks for the width it actually shows: the lists were downloading a full hero image per row (930 KB on
// /writing/ for thumbnails as small as 112px, 14 Dec 2026).
export const coverSet = (src) => {
  const [file, q] = String(src).split("?");
  if (!file.endsWith(".webp")) return undefined;
  const v = q ? `?${q}` : "";
  const at = (w) => `${file.replace(/\.webp$/, `-${w}.webp`)}${v} ${w}w`;
  return `${at(320)}, ${at(640)}, ${src} 1400w`;
};
