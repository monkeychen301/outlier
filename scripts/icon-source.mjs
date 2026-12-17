// Source SVG for the app icon. Kept in code so the brand can be regenerated.
export function iconSvg({ size = 512, padding = 0.18, radius = 0.22, bg = "#141518", accent = "#C6FF3D" } = {}) {
  const inner = size * (1 - padding * 2);
  const s = inner / 48;
  const off = size * padding;
  const dots = [];
  for (const x of [9, 19, 29]) for (const y of [10, 20, 30]) {
    if (x === 29 && y === 10) continue;
    dots.push(`<circle cx="${off + x * s}" cy="${off + (y + 9) * s}" r="${3.6 * s}" fill="#4A4D57"/>`);
  }
  dots.push(`<circle cx="${off + 38.5 * s}" cy="${off + 9.5 * s}" r="${5.6 * s}" fill="${accent}"/>`);
  const rx = radius * size;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${rx}" fill="${bg}"/>${dots.join("")}</svg>`;
}
