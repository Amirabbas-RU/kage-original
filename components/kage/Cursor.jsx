"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

// A quiet two-part cursor: an ink dot that tracks exactly, and a ring that trails it.
// The ring grows over links and shows a word over [data-cursor] areas.
// Only on a mouse or trackpad, and never with reduced motion. Clicks pass straight through.
export default function Cursor() {
  const dot = useRef(null), ring = useRef(null), label = useRef(null);

  useEffect(() => {
    const ok = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!ok.matches) return;
    const html = document.documentElement;
    html.classList.add("k-cursor-on");
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08 }), dy = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });
    let state = "", px = -1, py = -1;
    const scaleFor = (st) => (st === "label" ? 2.4 : st === "link" ? 1.7 : 1);

    const set = (next, text = "") => {
      if (next === state && label.current.textContent === text) return;
      state = next;
      label.current.textContent = text;
      gsap.to(ring.current, { scale: scaleFor(next), backgroundColor: next === "label" ? "rgba(26,22,18,0.92)" : "rgba(26,22,18,0)", duration: 0.45, ease: "expo.out" });
      gsap.to(label.current, { opacity: next === "label" ? 1 : 0, duration: 0.25 });
      gsap.to(dot.current, { scale: next ? 0 : 1, duration: 0.3 });
    };
    const read = (el) => {
      const t = el?.closest?.("[data-cursor], a, button");
      if (!t) set("");
      else if (t.dataset.cursor) set("label", t.dataset.cursor);
      else set("link");
    };
    const move = (e) => {
      px = e.clientX; py = e.clientY;
      dx(px); dy(py); rx(px); ry(py);
      gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3, overwrite: "auto" });
      read(e.target);
    };
    // the page moves under a still mouse: look again at what is now beneath it
    const scrolled = () => { if (px >= 0) read(document.elementFromPoint(px, py)); };
    const hide = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 });
    const down = () => gsap.to(ring.current, { scale: "-=0.25", duration: 0.2 });
    const up = () => gsap.to(ring.current, { scale: scaleFor(state), duration: 0.4 });

    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    addEventListener("scroll", scrolled, { passive: true });
    return () => {
      html.classList.remove("k-cursor-on");
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      removeEventListener("scroll", scrolled);
    };
  }, []);

  return (
    <div className="k-cursor" aria-hidden="true">
      <span className="k-cursor__ring" ref={ring}><span ref={label} /></span>
      <span className="k-cursor__dot" ref={dot} />
    </div>
  );
}
