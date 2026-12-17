// Generates PWA icons from the original Outlier mark: `npm run icons`
import sharp from "sharp";
import { writeFileSync } from "node:fs";
import { iconSvg } from "./icon-source.mjs";

const out = (name, svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/${name}`);

await out("icon-192.png", iconSvg({ size: 192 }), 192);
await out("icon-512.png", iconSvg({ size: 512 }), 512);
// Maskable: full-bleed background, mark inside the safe zone.
await out("maskable-512.png", iconSvg({ size: 512, padding: 0.26, radius: 0 }), 512);
await out("apple-touch-icon.png", iconSvg({ size: 180, radius: 0 }), 180);
// Browsers accept PNG data in favicon.ico.
await out("../favicon.ico", iconSvg({ size: 64, padding: 0.12 }), 48);
writeFileSync("src/app/icon.svg", iconSvg({ size: 64, padding: 0.12 }));
console.log("icons written");
