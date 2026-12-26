"use client";
import { useEffect, useRef, useState } from "react";

// A scene (painted in code, or an image file) is read off screen, then redrawn as
// horizontal lines whose thickness follows the brightness, like an engraving.
// row: line spacing in screen pixels. under: strength of the soft picture beneath the lines.
// ink: line brightness boost. box: size of the hover box in screen pixels.
const scenes = {
  lighthouse: { W: 1200, H: 720, horizon: 470, paint: paintScene, row: 5.5, under: 0, ink: 1, box: 120 },
  frieze: { W: 2000, H: 667, horizon: 667, src: "/footer-frieze.webp", row: 3.2, under: 0.85, ink: 1.5, box: 120 },
};

// The paint functions draw greys for the engraving, or colours for the picture under it.
let colored = false;
const k = (grey, colour) => (colored ? colour : grey);

function paintScene(g, W, H) {
  const fill = (color, points) => {
    g.fillStyle = color;
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
  };
  const sky = g.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, k("#000", "#0b1a3a")); sky.addColorStop(1, k("#444", "#46708f"));
  g.fillStyle = sky; g.fillRect(0, 0, W, H);

  // crescent moon
  g.fillStyle = k("#fff", "#ffe7a3"); g.beginPath(); g.arc(470, 165, 74, 0, 7); g.fill();
  g.fillStyle = k("#222", "#16294c"); g.beginPath(); g.arc(502, 145, 68, 0, 7); g.fill();

  // lamp beams
  fill(k("#666", "#8a8f7a"), [[800, 188], [0, 40], [0, 130]]);
  fill(k("#666", "#8a8f7a"), [[800, 188], [1200, 100], [1200, 210]]);

  // sea
  const sea = g.createLinearGradient(0, 470, 0, H);
  sea.addColorStop(0, k("#777", "#2c7f8c")); sea.addColorStop(1, k("#000", "#06222b"));
  g.fillStyle = sea; g.fillRect(0, 470, W, H - 470);
  for (let i = 0; i < 26; i++) fill(k("#ddd", "#f3d37a"), [[260 - i * 3, 480 + i * 9], [300 + i * 2, 483 + i * 9], [262 - i * 3, 485 + i * 9]]);

  // headland
  fill(k("#666", "#4f6b3a"), [[540, H], [640, 560], [700, 500], [770, 455], [870, 450], [960, 495], [1200, 420], [1200, H]]);
  fill(k("#c4c4c4", "#93a94f"), [[700, 500], [770, 455], [820, 460], [760, 540], [720, 640], [640, 690], [660, 570]]);
  fill(k("#3a3a3a", "#2e3f27"), [[820, 462], [960, 495], [890, 600], [940, H], [800, H], [840, 580]]);

  // lighthouse: lit side, shaded side, bands, lamp room, roof
  fill(k("#fff", "#f8f1e1"), [[760, 455], [782, 220], [804, 220], [804, 455]]);
  fill(k("#999", "#b9ab97"), [[804, 455], [804, 220], [822, 220], [846, 455]]);
  for (const y of [272, 344]) fill(k("#555", "#c0392b"), [[760, y], [846, y], [848, y + 30], [758, y + 30]]);
  fill(k("#000", "#1d1a18"), [[770, 210], [834, 210], [834, 222], [770, 222]]);
  fill(k("#fff", "#ffd24a"), [[782, 170], [822, 170], [822, 210], [782, 210]]);
  fill(k("#bbb", "#c0392b"), [[774, 170], [802, 132], [830, 170]]);
  fill(k("#000", "#6b3f22"), [[792, 420], [812, 420], [812, 455], [792, 455]]);

  // keeper's cottage
  fill(k("#ccc", "#e6c9a0"), [[870, 455], [870, 405], [940, 405], [940, 470]]);
  fill(k("#555", "#9c4a2f"), [[858, 408], [905, 368], [954, 408]]);
}

export default function Engraving({ label, scene = "lighthouse", className = "art" }) {
  const ref = useRef(null);
  const { W, H, horizon, paint, src, row, under, ink, box } = scenes[scene];
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!src) return;
    const picture = new Image();
    picture.onload = () => setImage(picture);
    picture.src = src;
    return () => { picture.onload = null; };
  }, [src]);

  useEffect(() => {
    if (src && !image) return; // wait for the picture to load
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    const layer = () => document.createElement("canvas");

    // The source picture, either the supplied file or a scene painted in code.
    let grey = image, colour = image;
    if (!image) {
      grey = layer(); colour = layer();
      for (const [target, inColour] of [[grey, false], [colour, true]]) {
        target.width = W; target.height = H;
        colored = inColour;
        paint(target.getContext("2d"), W, H);
      }
      colored = false;
    }

    // Everything below is drawn at the screen's own resolution, so nothing is resampled twice.
    const flat = layer(), faint = layer(), lines = layer();
    const fg = flat.getContext("2d", { willReadFrequently: true });
    const lg = lines.getContext("2d");
    let width = 0, height = 0, ratio = 1, pixels, place;

    function cover(target, source) {
      target.drawImage(source, place.x, place.y, place.w, place.h);
    }

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.round(canvas.clientWidth * ratio);
      height = Math.round(canvas.clientHeight * ratio);
      if (!width || !height) return;
      for (const c of [canvas, flat, faint, lines]) { c.width = width; c.height = height; }
      const scale = Math.max(width / W, height / H); // like object-fit: cover
      const posX = parseFloat(getComputedStyle(canvas).objectPosition) / 100;
      place = { x: (width - W * scale) * posX, y: (height - H * scale) * 0.5, w: W * scale, h: H * scale, scale };
      cover(fg, grey);
      pixels = fg.getImageData(0, 0, width, height).data;
      if (under) {
        const u = faint.getContext("2d");
        u.filter = "grayscale(1) brightness(1.45) contrast(1.15)";
        cover(u, grey);
      }
      engrave(0);
    }

    const light = (x, y) => {
      const p = (Math.min(height - 1, y) * width + Math.min(width - 1, x)) * 4;
      return (pixels[p] * 0.3 + pixels[p + 1] * 0.59 + pixels[p + 2] * 0.11) / 255;
    };

    // The moving lines are kept on their own layer, redrawn less often than the box.
    function engrave(t) {
      lg.clearRect(0, 0, width, height);
      lg.fillStyle = "#e9e1cd";
      const gap = row * ratio, step = Math.round(2 * ratio);
      const sea = place.y + horizon * place.scale;
      for (let y = Math.round(gap / 2); y < height; y += gap) {
        const amp = (y > sea ? 2.4 : 1.1) * ratio;
        const top = [], bottom = [];
        for (let x = 0; x <= width + step; x += step) {
          const b = Math.min(1, light(x, Math.round(y)) * ink);
          const u = x / ratio, v = y / ratio;
          const wave = Math.sin(u / 34 + v / 17 + (y > sea ? t : t * 0.35)) * amp;
          const half = Math.max(0.08 * ratio, Math.pow(b, 1.5) * gap * 0.46);
          top.push(x, y + wave - half);
          bottom.push(x, y + wave + half);
        }
        lg.beginPath();
        for (let i = 0; i < top.length; i += 2) lg.lineTo(top[i], top[i + 1]);
        for (let i = bottom.length - 2; i >= 0; i -= 2) lg.lineTo(bottom[i], bottom[i + 1]);
        lg.fill();
      }
    }

    // The reveal box eases toward the pointer and grows in and out.
    const target = { x: 0, y: 0 }, at = { x: 0, y: 0 };
    let on = false, shown = 0;

    // Each cell of the box gets a fixed random turn, so it builds up and breaks apart pixel by pixel.
    const CELLS = 12;
    const turns = Array.from({ length: CELLS * CELLS }, Math.random);

    function compose() {
      g.clearRect(0, 0, width, height);
      if (under) {
        g.globalAlpha = under;
        g.drawImage(faint, 0, 0);
        g.globalAlpha = 1 - under * 0.45;
      }
      g.drawImage(lines, 0, 0);
      g.globalAlpha = 1;
      if (shown <= 0) return;
      const size = box * ratio, cell = size / CELLS;
      const x = at.x - size / 2, y = at.y - size / 2;
      const edge = [];
      g.save();
      g.beginPath();
      for (let n = 0; n < turns.length; n++) {
        const age = shown * 1.25 - turns[n]; // below 0: not there yet; small: just arrived
        if (age <= 0) continue;
        const cx = Math.floor(x + (n % CELLS) * cell), cy = Math.floor(y + Math.floor(n / CELLS) * cell);
        const w = Math.ceil(cell) + 1;
        g.rect(cx, cy, w, w);
        if (age < 0.12 && shown < 1) edge.push([cx, cy, w]);
      }
      g.clip();
      g.fillStyle = "#090a0b";
      g.fillRect(x - 2, y - 2, size + 4, size + 4);
      cover(g, colour);
      g.restore();
      g.save();
      g.fillStyle = "rgba(233,225,205,0.55)";
      for (const [cx, cy, w] of edge) g.fillRect(cx, cy, w, w);
      // The hairline frame and corner dots settle in once most pixels have landed.
      g.globalAlpha = Math.max(0, (shown - 0.6) / 0.4);
      g.strokeStyle = g.fillStyle = "#e9e1cd";
      g.lineWidth = ratio;
      g.strokeRect(x, y, size, size);
      const dot = 4 * ratio;
      for (const [cx, cy] of [[x, y], [x + size, y], [x, y + size], [x + size, y + size]]) g.fillRect(cx - dot / 2, cy - dot / 2, dot, dot);
      g.restore();
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, before = 0, drawn = 0, visible = true;

    function tick(ms) {
      frame = 0;
      const dt = Math.min(64, ms - (before || ms - 16));
      before = ms;
      // Time-based easing, so the glide feels the same on any screen.
      const follow = still.matches ? 1 : 1 - Math.exp(-dt / 90);
      at.x += (target.x - at.x) * follow;
      at.y += (target.y - at.y) * follow;
      const step = still.matches ? 1 : dt / 320;
      shown = on ? Math.min(1, shown + step) : Math.max(0, shown - step);
      if (!still.matches && ms - drawn > 66) { drawn = ms; engrave(ms / 900); }
      compose();
      const settling = Math.abs((on ? 1 : 0) - shown) > 0.005 || Math.hypot(target.x - at.x, target.y - at.y) > 0.5;
      if (visible && (!still.matches || settling)) run();
      else before = 0;
    }
    function run() { if (!frame) frame = requestAnimationFrame(tick); }

    function move(event) {
      const rect = canvas.getBoundingClientRect();
      target.x = (event.clientX - rect.left) * ratio;
      target.y = (event.clientY - rect.top) * ratio;
      if (!on && shown < 0.05) { at.x = target.x; at.y = target.y; } // appear where the pointer is
      on = true;
      run();
    }
    function leave() { on = false; run(); }

    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointerleave", leave);
    const sized = new ResizeObserver(() => { resize(); if (place) compose(); run(); });
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) run(); });
    seen.observe(canvas);
    still.addEventListener("change", run);
    return () => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      sized.disconnect(); seen.disconnect();
      still.removeEventListener("change", run);
    };
  }, [W, H, horizon, paint, src, image, row, under, ink, box]);

  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
