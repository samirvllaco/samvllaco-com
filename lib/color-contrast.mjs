export function normalizeHex(value) {
  let hex = value.trim().replace(/^#/, "");
  if (hex.length === 3) hex = [...hex].map((digit) => digit + digit).join("");
  return /^[0-9a-f]{6}$/i.test(hex) ? "#" + hex.toUpperCase() : null;
}

function rgb(hex) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function contrastingInk(background) {
  return contrastRatio("#FFFFFF", background) >= 4.5 ? "#FFFFFF" : "#000000";
}

export function contrastColor(color, backgrounds, minimum) {
  const passes = (candidate) => backgrounds.every((bg) => contrastRatio(candidate, bg) >= minimum);
  if (passes(color)) return color;

  const channels = rgb(color);
  const destinations = [0, 255].filter((end) => passes(end ? "#FFFFFF" : "#000000"));
  for (let step = 1; step <= 100; step++) {
    for (const end of destinations) {
      const candidate = "#" + channels.map((channel) =>
        Math.round(channel + (end - channel) * step / 100).toString(16).padStart(2, "0")
      ).join("").toUpperCase();
      if (passes(candidate)) return candidate;
    }
  }
  return null;
}
