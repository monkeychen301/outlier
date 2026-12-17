// Renders the logo concept SVGs and a comparison sheet: `node scripts/logo-concepts.mjs`
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { iconSvg } from "./icon-source.mjs";

const BG = "#141518", LIME = "#C6FF3D", GREY = "#4A4D57";
const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${BG}"/>${inner}</svg>`;

const concepts = {
  // A: Breakaway. Eight dots in formation, one lime dot has left the grid.
  "a-breakaway": iconSvg({ size: 512, concept: "breakaway" }),
  // B: Lens. A camera-lens ring with the lime dot escaping its orbit.
  "b-lens": wrap(`<circle cx="236" cy="276" r="122" fill="none" stroke="#F4F5F0" stroke-width="44"/><circle cx="236" cy="276" r="34" fill="${GREY}"/><circle cx="392" cy="126" r="46" fill="${LIME}"/>`),
  // C: Viewfinder. Camera framing corners around an empty center; the find sits off-frame.
  "c-viewfinder": wrap(`<g fill="none" stroke="#F4F5F0" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"><path d="M110 190v-60h60"/><path d="M342 130h60v60"/><path d="M110 322v60h60"/><path d="M342 382h60v-60"/></g><circle cx="256" cy="256" r="22" fill="${GREY}"/><circle cx="338" cy="300" r="40" fill="${LIME}"/>`),
};

for (const [name, svg] of Object.entries(concepts)) writeFileSync(`brand/concepts/${name}.svg`, svg);

const labels = ["A · Breakaway", "B · Lens", "C · Viewfinder"];
const tile = 360, gap = 48, W = tile * 3 + gap * 4, H = tile + 230;
const pngs = await Promise.all(Object.values(concepts).map((s) => sharp(Buffer.from(s)).resize(tile, tile).png().toBuffer()));
const smalls = await Promise.all(Object.values(concepts).map((s) => sharp(Buffer.from(s)).resize(72, 72).png().toBuffer()));
const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${labels.map((l, i) => `<text x="${gap + i * (tile + gap) + tile / 2}" y="${tile + gap + 60}" font-family="DejaVu Sans, sans-serif" font-weight="700" font-size="30" fill="#F4F5F0" text-anchor="middle">${l}</text>`).join("")}</svg>`;
await sharp({ create: { width: W, height: H, channels: 4, background: "#0E0F11" } })
  .composite([
    ...pngs.map((b, i) => ({ input: b, left: gap + i * (tile + gap), top: gap })),
    ...smalls.map((b, i) => ({ input: b, left: gap + i * (tile + gap) + tile / 2 - 36, top: tile + gap + 100 })),
    { input: Buffer.from(text), left: 0, top: 0 },
  ])
  .png()
  .toFile("brand/logo-concepts.png");
console.log("done");
