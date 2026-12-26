"use client";
import { useEffect, useRef } from "react";

// Fine motes drifting upward through the hero, nudged aside by the pointer.
// Stops when off screen, and does not run with reduced motion.
export default function Dust() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (still.matches) return;
    const g = canvas.getContext("2d");
    const ratio = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0, frame = 0, visible = true, last = 0;
    const mouse = { x: -9999, y: -9999 };
    const count = innerWidth < 900 ? 28 : 64;
    const motes = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.6, s: 0.004 + Math.random() * 0.012, d: Math.random() * 6.28, a: 0.15 + Math.random() * 0.4, ox: 0, oy: 0 }));

    const size = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const tick = (t) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(50, t - (last || t)) / 16.7;
      last = t;
      g.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y -= m.s * 0.06 * dt;
        m.d += 0.01 * dt;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        let px = m.x * w + Math.sin(m.d) * 14, py = m.y * h;
        const dx = px - mouse.x, dy = py - mouse.y, dist = Math.hypot(dx, dy);
        const push = dist < 140 ? (1 - dist / 140) * 26 : 0;
        m.ox += ((dist ? (dx / dist) * push : 0) - m.ox) * 0.08;
        m.oy += ((dist ? (dy / dist) * push : 0) - m.oy) * 0.08;
        px += m.ox; py += m.oy;
        g.fillStyle = `rgba(74, 58, 40, ${m.a})`;
        g.beginPath(); g.arc(px, py, m.r, 0, 6.283); g.fill();
      }
    };
    const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const move = (e) => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };

    size();
    const ro = new ResizeObserver(size); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }); io.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    run();
    return () => { stop(); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);

  return <canvas ref={ref} className="k-dust" aria-hidden="true" />;
}
