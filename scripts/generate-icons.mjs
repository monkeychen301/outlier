// Generates PWA icons, favicon and in-app logo images from the mascot artwork
// (brand/mascot-source.png): `npm run icons`
import sharp from "sharp";

const SRC = "brand/mascot-source.png";
const BG = { r: 12, g: 73, b: 51, alpha: 1 }; // emerald background of the artwork

// The chameleon spans roughly x 160–1062, y 280–920 in the 1254px source.
const CX = 611;
const CY = 600;
const square = (side) => ({ left: Math.round(CX - side / 2), top: Math.round(CY - side / 2), width: side, height: side });

async function icon(name, size, side) {
  const pad = 200;
  const padded = await sharp(SRC).extend({ top: pad, bottom: pad, left: pad, right: pad, background: BG }).toBuffer();
  const r = square(side);
  await sharp(padded)
    .extract({ ...r, left: r.left + pad, top: r.top + pad })
    .resize(size, size)
    .png()
    .toFile(name);
}

await icon("public/icons/icon-192.png", 192, 1130);
await icon("public/icons/icon-512.png", 512, 1130);
await icon("public/icons/apple-touch-icon.png", 180, 1130);
// Maskable icons get cropped to a circle by Android: keep the mascot inside the safe zone.
await icon("public/icons/maskable-512.png", 512, 1320);
// In-app logo tile.
await icon("public/brand/logo-256.png", 256, 1130);
// Favicon: just the head, so it reads at 16–32px. Browsers accept PNG data in favicon.ico.
const head = { left: 520, top: 240, width: 580, height: 580 };
await sharp(SRC).extract(head).resize(48, 48).png().toFile("public/favicon.ico");
await sharp(SRC).extract(head).resize(128, 128).png().toFile("src/app/icon.png");
console.log("icons written");
