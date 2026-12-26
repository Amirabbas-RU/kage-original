"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import assets from "../../lib/kage-assets.json";
import { nav, hero, origins, craft, masks, finale, footer } from "../../lib/kage-content";
import Dust from "./Dust";
import Cursor from "./Cursor";

gsap.registerPlugin(ScrollTrigger);

// Responsive image from the processed asset set. width/height stop layout shift.
function Pic({ name, alt = "", sizes = "100vw", eager = false, preload = false, className }) {
  const a = assets[name];
  if (!a) return null;
  const set = a.widths.map((w) => `/kage/${name}-${w}.webp ${Math.min(w, a.w)}w`).join(", ");
  return (
    <img className={className} src={`/kage/${name}-${a.widths[0]}.webp`} srcSet={set} sizes={sizes} alt={alt}
      width={a.w} height={a.h} loading={eager || preload ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" draggable={false} />
  );
}

// Splits text into masked characters for staggered motion; screen readers get the plain text.
function Chars({ text, className = "" }) {
  return (
    <span className={`k-chars ${className}`}>
      <span className="k-sr">{text}</span>
      {text.split(" ").map((word, w) => (
        <span key={w}>
          {w > 0 && <span aria-hidden="true"> </span>}
          <span className="k-word" aria-hidden="true">
            {[...word].map((c, i) => <span className="k-ch" key={i}><span>{c}</span></span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

// A label that rolls to a copy of itself on hover.
const Roll = ({ children }) => <span className="k-roll" data-text={children}><span>{children}</span></span>;

function Action({ href, children, ghost }) {
  return (
    <a className={`k-btn${ghost ? " k-btn--ghost" : ""}`} href={href}>
      <Roll>{children}</Roll>
      <svg viewBox="0 0 24 10" aria-hidden="true"><path d="M0 5h22M17 1l5 4-5 4" /></svg>
    </a>
  );
}

export default function Kage() {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const q = (s) => el.querySelector(s);
    const qa = (s) => [...el.querySelectorAll(s)];
    let lenis = null;
    let collectionST = null;
    const mm = gsap.matchMedia();

    // ---- shared helpers -------------------------------------------------------------
    const setActiveMask = (i) => {
      qa("[data-mask-index]").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.maskIndex === i)));
      qa(".k-mask, .k-detail").forEach((m) => m.classList.toggle("is-active", +m.dataset.i === i));
      const counter = q(".k-counter b");
      if (counter) counter.textContent = String(i + 1).padStart(2, "0");
      const jp = q(".k-stage__jp");
      if (jp && jp.textContent !== masks[i].jp) jp.textContent = masks[i].jp;
    };
    setActiveMask(0);

    const scrollToTarget = (target, instant) => {
      if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else if (typeof target === "number") window.scrollTo({ top: target, behavior: instant ? "auto" : "smooth" });
      else target.scrollIntoView({ behavior: instant ? "auto" : "smooth" });
    };

    // In-page links go through the smooth scroller, then move focus for keyboard users.
    const onClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollToTarget(target, reduce);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
    };
    el.addEventListener("click", onClick);

    // Collection index: scroll to that mask's point in the pinned timeline, or switch directly.
    const onIndex = (e) => {
      const b = e.target.closest("[data-mask-index]");
      if (!b) return;
      const i = +b.dataset.maskIndex;
      if (collectionST) {
        const span = collectionST.end - collectionST.start;
        scrollToTarget(collectionST.start + (span * i) / (masks.length - 1) + (i ? 2 : 1));
      } else setActiveMask(i);
    };
    el.addEventListener("click", onIndex);

    // ---- motion, per device class ----------------------------------------------------
    mm.add(
      {
        full: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        lite: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
        off: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { full, off } = ctx.conditions;
        el.dataset.motion = off ? "off" : full ? "full" : "lite";
        el.classList.remove("is-loading");
        if (off) {
          collectionST = null;
          return;
        }

        // Smooth scrolling with inertia, driven by GSAP's ticker so ScrollTrigger stays in step.
        lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: 0.9 });
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (t) => lenis.raf(t * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        // 01 — Intro: a deliberate reveal of each layer, then the type.
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .from(".l-bg .k-inner", { clipPath: "inset(46% 8% 46% 8%)", scale: 1.25, duration: 2, ease: "expo.inOut" })
          .from(".l-kanji span", { opacity: 0, yPercent: 12, duration: 2.2 }, 0.7)
          .from(".l-figure .k-inner", { opacity: 0, yPercent: 8, duration: 2 }, 0.95)
          .from(".l-front .k-inner", { opacity: 0, xPercent: -14, duration: 2.2 }, 1.05)
          .from(".k-hero h1 .k-ch > span", { yPercent: 112, duration: 1.4, stagger: 0.07 }, 1.1)
          .from(".k-hero .k-hero__eyebrow, .k-hero .k-hero__line, .k-hero .k-hero__text, .k-hero .k-hero__actions", { opacity: 0, y: 22, duration: 1.2, stagger: 0.1 }, 1.45)
          .from(".k-nav, .k-progress, .k-scrollcue", { opacity: 0, duration: 1.2 }, 1.6);

        // Hero, scroll: every layer moves at its own speed (pinned on desktop for depth).
        const heroTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".k-hero", start: "top top", end: full ? "+=110%" : "bottom top", scrub: 1, pin: full ? ".k-hero__stage" : false },
        });
        heroTl
          .to(".l-bg", { yPercent: full ? 6 : 18, scale: 1.08 }, 0)
          .to(".l-kanji", { yPercent: -24 }, 0)
          .to(".l-figure", { yPercent: -10, scale: 1.06 }, 0)
          .to(".l-front", { yPercent: -38, xPercent: -6 }, 0)
          .to(".k-hero__copy", { yPercent: -30, opacity: 0 }, 0)
          .to(".k-hero h1", { letterSpacing: "0.12em" }, 0)
          .to(".k-scrollcue", { opacity: 0 }, 0)
          .to(".k-hero__veil", { opacity: 1 }, 0.35);

        // Section titles assemble letter by letter as they arrive (and come apart going back).
        qa(".k-title").forEach((t) => {
          gsap.from(t.querySelectorAll(".k-ch > span"), {
            yPercent: 110, rotate: 6, stagger: 0.03, ease: "power2.out",
            scrollTrigger: { trigger: t, start: "top 88%", end: "top 48%", scrub: 0.8 },
          });
        });
        qa(".k-reveal").forEach((r) => {
          gsap.from(r, { y: 40, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: r, start: "top 92%", end: "top 62%", scrub: 0.8 } });
        });

        // 02 — Origins: the handscroll unrolls sideways as you scroll down (desktop).
        if (full) {
          const track = q(".k-origins__track");
          const distance = () => track.scrollWidth - window.innerWidth;
          const pan = gsap.to(track, {
            x: () => -distance(), ease: "none",
            scrollTrigger: { trigger: ".k-origins", start: "top top", end: () => `+=${distance()}`, scrub: 1, pin: ".k-origins__pin", invalidateOnRefresh: true },
          });
          gsap.fromTo(".k-scroll img", { scale: 1.12, xPercent: 3 }, { scale: 1, xPercent: -3, ease: "none", scrollTrigger: { containerAnimation: pan, trigger: ".k-scroll", start: "left right", end: "right left", scrub: true } });
          qa(".k-note").forEach((n) => {
            gsap.from(n, { y: 50, opacity: 0, ease: "power2.out", scrollTrigger: { containerAnimation: pan, trigger: n, start: "left 92%", end: "left 62%", scrub: true } });
          });
          gsap.from(".k-emaki span", { yPercent: 60, opacity: 0, stagger: 0.15, scrollTrigger: { containerAnimation: pan, trigger: ".k-emaki", start: "left 95%", end: "left 55%", scrub: true } });
        }

        // 03 — Craft: the plate is uncovered like a brush wipe; rules draw in step.
        gsap.timeline({ scrollTrigger: { trigger: ".k-plate", start: "top 85%", end: "center 55%", scrub: 1 } })
          .from(".k-plate__clip", { clipPath: "inset(100% 0% 0% 0%)", ease: "none" })
          .from(".k-plate img", { scale: 1.3, ease: "none" }, 0);
        qa(".k-step").forEach((s) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: "top 88%", end: "top 55%", scrub: 0.8 } });
          tl.from(s.querySelector(".k-step__rule"), { scaleX: 0, ease: "none" })
            .from(s.querySelectorAll(".k-step__jp, h3, p"), { y: 30, opacity: 0, stagger: 0.08, ease: "power2.out" }, 0.1);
        });
        gsap.fromTo(".k-botanical", { yPercent: 25, rotate: -6 }, { yPercent: -25, rotate: 4, ease: "none", scrollTrigger: { trigger: ".k-craft", start: "top bottom", end: "bottom top", scrub: true } });

        // 04 — Collection: pinned; scroll progress turns from one mask to the next.
        const stepLen = full ? 85 : 70;
        const ms = qa(".k-mask"), ds = qa(".k-detail"), seam = q(".k-stage__seam");
        gsap.set(ms, { opacity: 1 });
        gsap.set(ms.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(ds.slice(1), { opacity: 0, y: 30 });
        const col = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: ".k-collection", start: "top top", end: `+=${stepLen * (masks.length - 1)}%`, scrub: 1, pin: ".k-collection__pin",
            onUpdate: (self) => setActiveMask(Math.round(self.progress * (masks.length - 1))),
          },
        });
        for (let i = 1; i < masks.length; i++) {
          col.fromTo(ms[i - 1], { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)" }, i - 1)
            .fromTo(ms[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, i - 1)
            .fromTo(ms[i - 1].querySelector("img"), { scale: 1, yPercent: 0 }, { scale: 0.94, yPercent: -5 }, i - 1)
            .fromTo(ms[i].querySelector("img"), { scale: 1.1, yPercent: 6 }, { scale: 1, yPercent: 0 }, i - 1)
            .fromTo(seam, { top: "100%", opacity: 1 }, { top: "0%", opacity: 0, ease: "power2.in" }, i - 1)
            .to(ds[i - 1], { opacity: 0, y: -30 }, i - 1)
            .to(ds[i], { opacity: 1, y: 0 }, i - 0.6)
            .to(".k-stage__jp", { yPercent: -4, duration: 0.5, ease: "none" }, i - 1);
        }
        collectionST = col.scrollTrigger;

        // 05 — Finale: the scene opens wide, then the ink rises into the footer.
        const fin = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".k-finale", start: "top top", end: full ? "+=160%" : "+=120%", scrub: 1, pin: ".k-finale__pin" },
        });
        fin.fromTo(".k-finale__art", { clipPath: "inset(16% 24% 16% 24%)", scale: 1 }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0)
          .fromTo(".k-finale__art img", { scale: 1.35 }, { scale: 1, duration: 1.3 }, 0)
          .from(".k-finale__copy .k-ch > span", { yPercent: 110, stagger: 0.015, duration: 0.5 }, 0.4)
          .from(".k-finale__copy .k-fade", { opacity: 0, y: 24, stagger: 0.1, duration: 0.4 }, 0.7)
          .to(".k-finale__ink", { opacity: 1, duration: 0.6 }, 1.35)
          .to(".k-finale__fade", { opacity: 0, duration: 0.6 }, 1.35)
          .to(".k-finale__copy", { color: "#efe6d2", duration: 0.6 }, 1.35);

        gsap.fromTo(".k-foot__pine", { yPercent: 30 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".k-foot", start: "top bottom", end: "bottom bottom", scrub: true } });
        gsap.from(".k-foot__kanji", { yPercent: 30, opacity: 0, ease: "none", scrollTrigger: { trigger: ".k-foot", start: "top 80%", end: "bottom bottom", scrub: true } });

        // Navigation indicator and chapter counter follow the section in view.
        const indicator = q(".k-nav__indicator");
        const chapters = [["top", 0], ...nav.map(([h], i) => [h.slice(1), i + 1])];
        const showChapter = (id) => {
          const n = chapters.find(([c]) => c === id)?.[1] ?? 0;
          q(".k-progress__num").textContent = String(n + 1).padStart(2, "0");
          const link = q(`.k-nav a[href="#${id}"]`);
          qa(".k-nav__links a").forEach((a) => a.toggleAttribute("aria-current", a === link));
          if (!link) return gsap.to(indicator, { scaleX: 0, duration: 0.5, ease: "power3.out" });
          const box = link.getBoundingClientRect(), parent = indicator.parentElement.getBoundingClientRect();
          gsap.to(indicator, { x: box.left - parent.left, width: box.width, scaleX: 1, duration: 0.7, ease: "expo.out" });
        };
        chapters.forEach(([id]) => {
          const s = document.getElementById(id);
          if (s) ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: (st) => st.isActive && showChapter(id) });
        });
        gsap.to(".k-progress__bar b", { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } });

        // Mouse: depth parallax in the hero, tilt and light on the masks, a loupe on the plate.
        const cleanups = [];
        if (full && matchMedia("(pointer: fine)").matches) {
          const layers = qa(".k-hero [data-depth]").map((l) => ({
            depth: +l.dataset.depth,
            x: gsap.quickTo(l.querySelector(".k-inner"), "x", { duration: 1.4, ease: "power3" }),
            y: gsap.quickTo(l.querySelector(".k-inner"), "y", { duration: 1.4, ease: "power3" }),
          }));
          const fig = gsap.quickTo(".l-figure .k-inner", "rotationY", { duration: 1.6, ease: "power3" });
          const onMove = (e) => {
            const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
            layers.forEach((l) => { l.x(-mx * l.depth * innerWidth); l.y(-my * l.depth * innerHeight); });
            fig(mx * 7);
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));

          const stage = q(".k-stage"), tilt = q(".k-stage__tilt");
          const rx = gsap.quickTo(tilt, "rotationX", { duration: 1, ease: "power3" }), ry = gsap.quickTo(tilt, "rotationY", { duration: 1, ease: "power3" });
          const onTilt = (e) => {
            const b = stage.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
            ry((px - 0.5) * 16); rx(-(py - 0.5) * 12);
            tilt.style.setProperty("--lx", `${px * 100}%`); tilt.style.setProperty("--ly", `${py * 100}%`);
          };
          const offTilt = () => { rx(0); ry(0); };
          stage.addEventListener("pointermove", onTilt);
          stage.addEventListener("pointerleave", offTilt);
          cleanups.push(() => { stage.removeEventListener("pointermove", onTilt); stage.removeEventListener("pointerleave", offTilt); });

          const plate = q(".k-plate"), loupe = q(".k-loupe"), img = plate.querySelector("img");
          const lx = gsap.quickTo(loupe, "x", { duration: 0.5, ease: "power3" }), ly = gsap.quickTo(loupe, "y", { duration: 0.5, ease: "power3" });
          const zoom = 2.4;
          const onLoupe = (e) => {
            const b = plate.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
            lx(x); ly(y);
            loupe.style.backgroundImage = `url(${img.currentSrc || img.src})`;
            loupe.style.backgroundSize = `${b.width * zoom}px ${b.height * zoom}px`;
            loupe.style.backgroundPosition = `${-x * zoom + 90}px ${-y * zoom + 90}px`;
          };
          const inLoupe = () => gsap.to(loupe, { scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" });
          const outLoupe = () => gsap.to(loupe, { scale: 0.4, opacity: 0, duration: 0.4, ease: "power2.in" });
          plate.addEventListener("pointermove", onLoupe);
          plate.addEventListener("pointerenter", inLoupe);
          plate.addEventListener("pointerleave", outLoupe);
          cleanups.push(() => { plate.removeEventListener("pointermove", onLoupe); plate.removeEventListener("pointerenter", inLoupe); plate.removeEventListener("pointerleave", outLoupe); });
        }

        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        document.fonts?.ready.then(refresh);

        return () => {
          cleanups.forEach((f) => f());
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(raf);
          lenis.destroy();
          lenis = null;
          collectionST = null;
        };
      },
      el,
    );

    return () => {
      mm.revert();
      el.removeEventListener("click", onClick);
      el.removeEventListener("click", onIndex);
    };
  }, []);

  return (
    <div className="kage is-loading" ref={root}>
      <a className="k-skip" href="#origins">Skip to content</a>
      <Cursor />

      <header className="k-nav">
        <a className="k-brand" href="#top" aria-label="KAGE, back to the beginning">
          <span>KAGE</span><span lang="ja" aria-hidden="true">影</span>
        </a>
        <nav aria-label="Chapters">
          <div className="k-nav__links">
            {nav.map(([href, label]) => <a key={href} href={href}><Roll>{label}</Roll></a>)}
            <i className="k-nav__indicator" aria-hidden="true" />
          </div>
        </nav>
      </header>

      <div className="k-progress" aria-hidden="true">
        <span className="k-progress__num">01</span>
        <span className="k-progress__bar"><b /></span>
        <span>05</span>
      </div>

      <main id="main">
        {/* 01 — Introduction */}
        <section className="k-hero" id="top" aria-labelledby="k-hero-title">
          <div className="k-hero__stage">
            <div className="k-layer l-bg" data-depth="0.012"><div className="k-inner"><Pic name="landscape" eager sizes="110vw" alt="Misty mountains at moonrise, with a castle keep on a far crag" /></div></div>
            <div className="k-layer l-kanji" data-depth="0.028" aria-hidden="true"><div className="k-inner"><span lang="ja">影</span></div></div>
            <Dust />
            <div className="k-layer l-figure" data-depth="0.045"><div className="k-inner"><Pic name="samurai" eager sizes="(min-width: 900px) 34vw, 70vw" alt="A samurai in lamellar armour, both hands resting on a sheathed sword" /></div></div>
            <div className="k-layer l-front" data-depth="0.085" aria-hidden="true"><div className="k-inner"><Pic name="pine" sizes="60vw" /></div></div>
            <div className="k-hero__fade" aria-hidden="true" />
            <div className="k-hero__veil" aria-hidden="true" />

            <div className="k-hero__copy">
              <p className="k-hero__eyebrow"><span>No. 01</span>{hero.eyebrow}</p>
              <h1 id="k-hero-title"><Chars text={hero.title} /></h1>
              <p className="k-hero__line">{hero.line}</p>
              <p className="k-hero__text">{hero.text}</p>
              <div className="k-hero__actions">
                <Action href={hero.primary[0]}>{hero.primary[1]}</Action>
                <Action href={hero.secondary[0]} ghost>{hero.secondary[1]}</Action>
              </div>
            </div>
            <p className="k-hero__vertical" lang="ja" aria-hidden="true">影は形に従う</p>
            <a className="k-scrollcue" href="#origins"><span>Scroll</span><i /></a>
          </div>
        </section>

        {/* 02 — Origins */}
        <section className="k-origins" id="origins" aria-labelledby="k-origins-title">
          <div className="k-origins__pin">
            <div className="k-origins__track">
              <header className="k-panel">
                <p className="k-num">{origins.number}</p>
                <h2 className="k-title" id="k-origins-title"><Chars text={origins.title} /></h2>
                <p className="k-lead">{origins.intro}</p>
              </header>
              <figure className="k-scroll" tabIndex={0} aria-label="Handscroll, scrolls sideways">
                <div className="k-scroll__frame"><Pic name="scroll" sizes="(min-width: 900px) 150vh, 125vh" alt="A handscroll: mounted samurai and retainers crossing an arched bridge beneath pines, scenes parted by bands of cloud" /></div>
                <figcaption className="k-notes">
                  {origins.notes.map(([title, text], i) => (
                    <div className="k-note" key={title}><span className="k-note__n">{["一", "二", "三"][i]}</span><h3>{title}</h3><p>{text}</p></div>
                  ))}
                </figcaption>
              </figure>
              <div className="k-emaki" aria-hidden="true"><span lang="ja">絵</span><span lang="ja">巻</span><small>emaki, the picture scroll</small></div>
            </div>
          </div>
        </section>

        {/* 03 — The art of craft */}
        <section className="k-craft" id="craft" aria-labelledby="k-craft-title">
          <div className="k-botanical" aria-hidden="true"><Pic name="botanical" sizes="22vw" /></div>
          <header className="k-section-head">
            <p className="k-num">{craft.number}</p>
            <h2 className="k-title" id="k-craft-title"><Chars text={craft.title} /></h2>
            <p className="k-lead k-reveal">{craft.intro}</p>
          </header>
          <div className="k-craft__grid">
            <figure className="k-plate">
              <div className="k-plate__clip"><Pic name="craft" sizes="(min-width: 900px) 44vw, 92vw" alt="A study plate: a half-carved Noh mask in pale cypress, with chisels, gouges, brushes and pigment bowls" /></div>
              <div className="k-loupe" aria-hidden="true" />
              <figcaption>Plate III. The carver's bench</figcaption>
            </figure>
            <ol className="k-steps">
              {craft.steps.map(([name, jp, text], i) => (
                <li className="k-step" key={name}>
                  <i className="k-step__rule" aria-hidden="true" />
                  <span className="k-step__n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="k-step__jp" lang="ja" aria-hidden="true">{jp}</span>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 04 — The collection */}
        <section className="k-collection" id="collection" aria-labelledby="k-collection-title">
          <div className="k-collection__pin">
            <header className="k-collection__head">
              <p className="k-num">04</p>
              <h2 className="k-title" id="k-collection-title"><Chars text="The collection" /></h2>
            </header>
            <ol className="k-index" aria-label="Masks in the collection">
              {masks.map((m, i) => (
                <li key={m.id}>
                  <button type="button" data-mask-index={i} aria-current={i === 0}>
                    <span className="k-index__n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="k-index__name">{m.name}</span>
                    <span className="k-index__jp" lang="ja">{m.jp}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="k-stage" data-cursor="Turn">
              <span className="k-stage__jp" lang="ja" aria-hidden="true">{masks[0].jp}</span>
              <div className="k-stage__tilt">
                {masks.map((m, i) => (
                  <div className={`k-mask${i === 0 ? " is-active" : ""}`} data-i={i} key={m.id}>
                    <Pic name={`mask-${m.id}`} preload sizes="(min-width: 900px) 30vw, 60vw" alt={`${m.name} mask`} />
                  </div>
                ))}
                <i className="k-stage__light" aria-hidden="true" />
                <i className="k-stage__seam" aria-hidden="true" />
              </div>
            </div>
            <div className="k-details" aria-live="polite">
              {masks.map((m, i) => (
                <article className={`k-detail${i === 0 ? " is-active" : ""}`} data-i={i} key={m.id}>
                  <h3>{m.name} <span lang="ja">{m.jp}</span></h3>
                  <p>{m.note}</p>
                  <dl>{m.meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                </article>
              ))}
            </div>
            <p className="k-counter" aria-hidden="true"><b>01</b> / {String(masks.length).padStart(2, "0")}</p>
          </div>
        </section>

        {/* 05 — Final experience */}
        <section className="k-finale" id="visit" aria-labelledby="k-finale-title">
          <div className="k-finale__pin">
            <div className="k-finale__art"><Pic name="finale" sizes="100vw" alt="A lone samurai walking away along a mountain path into deep mist" /></div>
            <div className="k-finale__fade" aria-hidden="true" />
            <div className="k-finale__ink" aria-hidden="true" />
            <div className="k-finale__copy">
              <p className="k-num k-fade">{finale.number}</p>
              <h2 id="k-finale-title"><Chars text={finale.title} /></h2>
              <p className="k-fade k-finale__text">{finale.text}</p>
              <div className="k-hero__actions k-fade">
                <Action href={finale.primary[0]}>{finale.primary[1]}</Action>
                <Action href={finale.secondary[0]} ghost>{finale.secondary[1]}</Action>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 06 — Footer */}
      <footer className="k-foot">
        <div className="k-foot__pine" aria-hidden="true"><Pic name="pine" sizes="80vw" /></div>
        <div className="k-foot__inner">
          <p className="k-foot__closing">{footer.closing}</p>
          <div className="k-foot__cols">
            {footer.columns.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                {links.map(([href, label]) => <a key={label} href={href}><Roll>{label}</Roll></a>)}
              </div>
            ))}
          </div>
          <div className="k-foot__kanji" lang="ja" aria-hidden="true">影</div>
          <div className="k-foot__legal">
            <span>{footer.legal}</span>
            <span>{footer.credit}</span>
            <a href="#top"><Roll>Back to the top</Roll></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
