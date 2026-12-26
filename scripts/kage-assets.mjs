// Turns the generated source images in public/kage/raw into web-ready WebP files.
// Opaque artwork is resized. Figures drawn on plain paper are cut out: the paper that
// touches the image edge is flood-filled to transparent, so light areas inside the
// figure (armour, gesso) stay solid. Writes lib/kage-assets.json with the sizes.
// Run: node scripts/kage-assets.mjs   (needs ffmpeg and ffprobe on PATH)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const raw = path.join(root, "public/kage/raw");
const outDir = path.join(root, "public/kage");

// name: [widths], cut: remove paper background
const plan = {
  landscape: { widths: [1400, 2600] },
  scroll: { widths: [1800, 3000] },
  craft: { widths: [800, 1400] },
  finale: { widths: [1400, 2600] },
  samurai: { widths: [700, 1300], cut: true },
  pine: { widths: [900, 1800], cut: true, holes: true },
  botanical: { widths: [500, 1000], cut: true, holes: true },
  "mask-koomote": { widths: [600, 1100], cut: true },
  "mask-hannya": { widths: [600, 1100], cut: true },
  "mask-okina": { widths: [600, 1100], cut: true },
  "mask-kitsune": { widths: [600, 1100], cut: true },
};

const run = (args, input) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { input, maxBuffer: 1 << 30 });
const size = (file) =>
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]).toString().trim().split(",").map(Number);

// Labels 4-connected regions where test(i) is true; calls each(region pixels) per region.
function regions(w, h, test, each) {
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || !test(start)) continue;
    let top = 0; const pixels = [];
    seen[start] = 1; stack[top++] = start;
    while (top) {
      const i = stack[--top], x = i % w; pixels.push(i);
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < w * h && !seen[j] && test(j)) { seen[j] = 1; stack[top++] = j; }
    }
    each(pixels);
  }
}

function cutout(file, holes) {
  const [w, h] = size(file);
  const rgb = run(["-i", file, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  // Reference paper colour: average of the outer border.
  let n = 0, R = 0, G = 0, B = 0;
  const add = (i) => { R += rgb[i * 3]; G += rgb[i * 3 + 1]; B += rgb[i * 3 + 2]; n++; };
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
  R /= n; G /= n; B /= n;
  const isPaper = (i) => Math.abs(rgb[i * 3] - R) + Math.abs(rgb[i * 3 + 1] - G) + Math.abs(rgb[i * 3 + 2] - B) < 58;

  // Flood fill from every border pixel.
  const bg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;
  const push = (i) => { if (!bg[i] && isPaper(i)) { bg[i] = 1; queue[tail++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (head < tail) {
    const i = queue[head++], x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < w * (h - 1)) push(i + w);
  }

  // Enclosed paper (gaps between branches) also goes, for open drawings.
  if (holes) regions(w, h, (i) => !bg[i] && isPaper(i), (px) => { if (px.length > 250) for (const i of px) bg[i] = 1; });
  // Stray specks of paper texture: drop small islands of figure.
  const minIsland = Math.round(w * h * 0.0005);
  regions(w, h, (i) => !bg[i], (px) => { if (px.length < minIsland) for (const i of px) bg[i] = 1; });

  // Soft edge: blur the mask a little, and fade paper-toned pixels next to the edge.
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = bg[i] ? 0 : 1;
  const blur = (src) => {
    const dst = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0, c = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx >= 0 && yy >= 0 && xx < w && yy < h) { s += src[yy * w + xx]; c++; }
          }
        dst[y * w + x] = s / c;
      }
    return dst;
  };
  const soft = blur(blur(alpha));

  // Crop to the figure with a small margin.
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (soft[y * w + x] > 0.05) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const m = 12;
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const rgba = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const s = (y + y0) * w + (x + x0), d = (y * cw + x) * 4;
      rgba[d] = rgb[s * 3]; rgba[d + 1] = rgb[s * 3 + 1]; rgba[d + 2] = rgb[s * 3 + 2];
      rgba[d + 3] = Math.round(Math.min(1, soft[s]) * 255);
    }
  return { rgba, w: cw, h: ch };
}

const manifest = {};
for (const [name, { widths, cut, holes }] of Object.entries(plan)) {
  const file = path.join(raw, `${name}.src`);
  if (!fs.existsSync(file)) { console.warn(`skip ${name}: no source yet`); continue; }
  let input, args, w, h;
  if (cut) {
    const c = cutout(file, holes);
    ({ w, h } = c);
    input = c.rgba;
    args = ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${w}x${h}`, "-i", "-"];
  } else {
    [w, h] = size(file);
    args = ["-i", file];
  }
  const made = [];
  for (const target of widths) {
    const tw = Math.min(target, w);
    const out = path.join(outDir, `${name}-${target}.webp`);
    run([...args, "-vf", `scale=${tw}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", cut ? "78" : "80",
      ...(cut ? ["-pix_fmt", "yuva420p"] : []), out], input);
    made.push(target);
  }
  manifest[name] = { w, h, widths: made };
  console.log(`${name}: ${w}x${h} -> ${made.join(", ")}`);
}
fs.writeFileSync(path.join(root, "lib/kage-assets.json"), JSON.stringify(manifest, null, 2) + "\n");
