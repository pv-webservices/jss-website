// Removes the ivory backdrop from the raster logo artwork, keeping the car and chauffeur intact.
// 1. Flood-fills light, low-saturation pixels from the image border (with a small luminance step so
//    the fill stops at soft shading) and also clears enclosed backdrop pockets such as letter counters.
// 2. Pockets inside the KEEP boxes (car body, white shirt) stay opaque.
// 3. A thin band next to the removed area is "colour-to-alpha" un-blended against the local backdrop
//    colour, so drop shadows and glows fade out instead of leaving a cream halo.
import sharp from 'sharp';

const STEP = 6;
const BAND = 5;
const MIN_POCKET = 40;

export async function cutoutLogo(source, crop, keep, wedges = []) {
  const { data, info } = await sharp(source).extract(crop).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const lum = p => data[p * 3] * 0.299 + data[p * 3 + 1] * 0.587 + data[p * 3 + 2] * 0.114;
  const backdropLike = p => {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    return min > 196 && max - min < 34 && r >= b - 4;
  };
  const inside = (box, x, y) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
  const kept = p => keep.some(box => inside(box, p % W, (p / W) | 0));

  const remove = new Uint8Array(N);
  const seen = new Uint8Array(N);
  for (let start = 0; start < N; start++) {
    if (seen[start] || !backdropLike(start)) continue;
    const members = [start];
    const stack = [start];
    seen[start] = 1;
    let border = false, minX = W, maxX = 0, minY = H, maxY = 0;
    while (stack.length) {
      const p = stack.pop();
      const x = p % W, y = (p / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) border = true;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (q < 0 || seen[q] || !backdropLike(q) || Math.abs(lum(q) - lum(p)) > STEP) continue;
        seen[q] = 1; stack.push(q); members.push(q);
      }
    }
    const protectedPocket = keep.some(box => minX >= box.x0 && maxX <= box.x1 && minY >= box.y0 && maxY <= box.y1);
    if (border || (!protectedPocket && members.length >= MIN_POCKET)) for (const p of members) remove[p] = 1;
  }
  for (const [ax, ay, bx, by, cx, cy] of wedges) {
    const area = (x1, y1, x2, y2, x3, y3) => Math.abs((x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2);
    const total = area(ax, ay, bx, by, cx, cy);
    for (let y = Math.min(ay, by, cy); y <= Math.max(ay, by, cy); y++) for (let x = Math.min(ax, bx, cx); x <= Math.max(ax, bx, cx); x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const sum = area(x, y, bx, by, cx, cy) + area(ax, ay, x, y, cx, cy) + area(ax, ay, bx, by, x, y);
      if (sum <= total + 0.5) remove[y * W + x] = 1;
    }
  }

  // Local backdrop colour on a coarse grid, from the removed pixels.
  const G = 30, gw = Math.ceil(W / G), gh = Math.ceil(H / G);
  const cells = new Float64Array(gw * gh * 4);
  const all = [0, 0, 0, 0];
  for (let p = 0; p < N; p++) if (remove[p]) {
    const c = (((p / W) | 0) / G | 0) * gw + ((p % W) / G | 0);
    for (let k = 0; k < 3; k++) { cells[c * 4 + k] += data[p * 3 + k]; all[k] += data[p * 3 + k]; }
    cells[c * 4 + 3]++; all[3]++;
  }
  const backdropAt = p => {
    const c = (((p / W) | 0) / G | 0) * gw + ((p % W) / G | 0);
    const n = cells[c * 4 + 3];
    return n > 20 ? [cells[c * 4] / n, cells[c * 4 + 1] / n, cells[c * 4 + 2] / n] : [all[0] / all[3], all[1] / all[3], all[2] / all[3]];
  };

  // Chamfer distance to the removed area.
  const dist = new Float32Array(N).fill(1e9);
  for (let p = 0; p < N; p++) if (remove[p]) dist[p] = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (x) dist[p] = Math.min(dist[p], dist[p - 1] + 1); if (y) dist[p] = Math.min(dist[p], dist[p - W] + 1); }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const p = y * W + x; if (x < W - 1) dist[p] = Math.min(dist[p], dist[p + 1] + 1); if (y < H - 1) dist[p] = Math.min(dist[p], dist[p + W] + 1); }

  const out = Buffer.alloc(N * 4);
  for (let p = 0; p < N; p++) {
    let r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2], alpha = 1;
    if (remove[p]) alpha = 0;
    else if (dist[p] <= BAND && !kept(p)) {
      const B = backdropAt(p);
      alpha = 0;
      for (const [c, bc] of [[r, B[0]], [g, B[1]], [b, B[2]]]) alpha = Math.max(alpha, c < bc ? (bc - c) / bc : (c - bc) / Math.max(1, 255 - bc));
      alpha = Math.min(1, alpha * 1.15);
      if (alpha > 0.02) { r = (r - B[0] * (1 - alpha)) / alpha; g = (g - B[1] * (1 - alpha)) / alpha; b = (b - B[2] * (1 - alpha)) / alpha; }
    }
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    out[p * 4] = clamp(r); out[p * 4 + 1] = clamp(g); out[p * 4 + 2] = clamp(b); out[p * 4 + 3] = clamp(alpha * 255);
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
}
