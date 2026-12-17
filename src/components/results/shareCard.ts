/** Renders a shareable results card (1080×1350 PNG) entirely on-device. */
import { brand } from "@/config/brand";
import { TIER_META } from "@/lib/scoring/rarity";
import type { HuntResult } from "@/lib/store/types";
import { formatHuntDate, huntNumber } from "@/lib/time";

const W = 1080;
const H = 1350;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

async function loadImage(blob: Blob): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(blob);
  } catch {
    return null;
  }
}

export async function renderShareCard(opts: { huntId: string; result: HuntResult; photos: Array<Blob | null>; includePhotos: boolean }): Promise<Blob> {
  const { huntId, result, photos, includePhotos } = opts;
  await Promise.all([
    document.fonts.load('700 100px "Space Grotesk Variable"'),
    document.fonts.load('500 40px "Inter Variable"'),
  ]).catch(() => undefined);

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#121614";
  ctx.fillRect(0, 0, W, H);

  // Glow
  const g = ctx.createRadialGradient(W - 120, 140, 0, W - 120, 140, 520);
  g.addColorStop(0, "rgba(198,255,61,0.16)");
  g.addColorStop(1, "rgba(198,255,61,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Logo mark + wordmark
  const ox = 80;
  const oy = 70;
  const logo = await fetch("/brand/logo-256.png").then((r) => r.blob()).then(loadImage).catch(() => null);
  if (logo) {
    ctx.save();
    roundRect(ctx, ox, oy, 104, 104, 24);
    ctx.clip();
    ctx.drawImage(logo, ox, oy, 104, 104);
    ctx.restore();
    logo.close();
  }
  ctx.fillStyle = "#FAF9F0";
  ctx.font = '700 64px "Space Grotesk Variable", sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText(brand.name.toLowerCase(), ox + 120, oy + 54);

  ctx.fillStyle = "#A2A5AE";
  ctx.font = '600 34px "Inter Variable", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(`Hunt #${huntNumber(huntId)} · ${formatHuntDate(huntId)}`, W - 80, oy + 54);
  ctx.textAlign = "left";

  // Score
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#C6FF37";
  ctx.font = '700 260px "Space Grotesk Variable", sans-serif';
  const scoreText = String(result.main);
  ctx.fillText(scoreText, 72, 480);
  const sw = ctx.measureText(scoreText).width;
  ctx.fillStyle = "#6F727B";
  ctx.font = '700 80px "Space Grotesk Variable", sans-serif';
  ctx.fillText("/100", 72 + sw + 16, 480);

  ctx.fillStyle = "#FAF9F0";
  ctx.font = '600 44px "Inter Variable", sans-serif';
  const top = Math.max(1, Math.round(100 - result.percentile));
  ctx.fillText(`Top ${top}% · Rank #${result.rank.toLocaleString()}`, 80, 570);

  // Tiles
  const gap = 20;
  const n = result.prompts.length;
  const tileW = (W - 160 - gap * (n - 1)) / n;
  const tileH = tileW * 1.3;
  const ty = 660;
  for (let i = 0; i < n; i++) {
    const p = result.prompts[i];
    const x = 80 + i * (tileW + gap);
    const tier = p?.score.tier;
    const color = tier ? TIER_META[tier].color : "#30323A";
    const img = includePhotos && photos[i] ? await loadImage(photos[i]!) : null;
    ctx.save();
    roundRect(ctx, x, ty, tileW, tileH, 28);
    ctx.clip();
    if (img) {
      const scale = Math.max(tileW / img.width, tileH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, x + (tileW - dw) / 2, ty + (tileH - dh) / 2, dw, dh);
      img.close();
    } else {
      ctx.fillStyle = tier ? `${color}2A` : "#1C1D21";
      ctx.fillRect(x, ty, tileW, tileH);
    }
    ctx.restore();
    ctx.lineWidth = 6;
    ctx.strokeStyle = color;
    roundRect(ctx, x + 3, ty + 3, tileW - 6, tileH - 6, 26);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = tier ? color : "#6F727B";
    ctx.font = '700 56px "Space Grotesk Variable", sans-serif';
    ctx.fillText(p && p.score.score > 0 ? String(p.score.score) : "–", x + tileW / 2, ty + tileH + 74);
    ctx.font = '600 22px "Inter Variable", sans-serif';
    ctx.fillText(tier ? TIER_META[tier].label.toUpperCase() : "SKIPPED", x + tileW / 2, ty + tileH + 110);
    ctx.textAlign = "left";
  }

  // Footer
  ctx.fillStyle = "#A9B0AA";
  ctx.font = '500 30px "Inter Variable", sans-serif';
  ctx.fillText(`Main prompt + ${n - 1} bonus · extended total ${result.total}`, 80, H - 150);
  ctx.font = '500 36px "Inter Variable", sans-serif';
  ctx.fillText(brand.tagline, 80, H - 90);

  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("render failed"))), "image/png"));
}
