"use client";

import { useEffect, useRef, useState } from "react";
import { PARTY_CHAPTERS } from "../content/b2b-catalog";
import { clamp, lerp } from "./b2b-motion";

/**
 * Act II: Full-Bleed Scroll-Scrubbed Photo-Wipe Cinema (340vh pinned on desktop).
 * Each chapter's 35mm photograph physically wipes upward over the previous one
 * via 1:1 scrubbed `clip-path: inset(...)` writes directly to DOM refs.
 * Zero nested cards, zero pill badges, zero progress boxes.
 */
export function B2BPartyArc({ reducedMotion }: { reducedMotion: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRefs = useRef<(HTMLImageElement | null)[]>([]);
  const railFillRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (reducedMotion || !isDesktop) {
      photoRefs.current.forEach((img, idx) => {
        if (!img) return;
        img.style.clipPath = idx === activeIndex ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)";
        img.style.transform = "scale(1)";
      });
      return;
    }

    const total = PARTY_CHAPTERS.length;
    const segments = total - 1;
    let targetP = 0;
    let curP = 0;
    let rafId = 0;
    let running = false;

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const travel = Math.max(rect.height - vh, 1);
      targetP = clamp(-rect.top / travel, 0, 1);
    };

    const paint = () => {
      const p = curP;
      const exactIdx = p * segments;
      const nearest = clamp(Math.round(exactIdx), 0, total - 1);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));

      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      }

      photoRefs.current.forEach((img, i) => {
        if (!img) return;
        if (i === 0) {
          img.style.clipPath = "inset(0% 0 0 0)";
          const s = 1.02 - clamp(exactIdx, 0, 1) * 0.02;
          img.style.transform = `scale(${s.toFixed(4)})`;
          return;
        }
        const wipe = clamp(exactIdx - (i - 1), 0, 1);
        const topPct = (1 - wipe) * 100;
        const scale = 1.05 - wipe * 0.05;
        img.style.clipPath = `inset(${topPct.toFixed(2)}% 0 0 0)`;
        img.style.transform = `scale(${scale.toFixed(4)})`;
      });
    };

    const tick = () => {
      curP = lerp(curP, targetP, 0.22);
      paint();
      if (Math.abs(targetP - curP) < 0.0008) {
        curP = targetP;
        paint();
        running = false;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      measure();
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    measure();
    curP = targetP;
    paint();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, activeIndex]);

  const active = PARTY_CHAPTERS[activeIndex] ?? PARTY_CHAPTERS[0]!;

  const handleSelectChapter = (idx: number) => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    setActiveIndex(idx);
    if (reducedMotion || !isDesktop || !sectionRef.current) return;

    const rect = sectionRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const travel = Math.max(rect.height - window.innerHeight, 1);
    const targetProgress = idx / (PARTY_CHAPTERS.length - 1);
    window.scrollTo({
      top: sectionTop + travel * targetProgress,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="b2b-arc-section"
      data-dark-band="true"
      id="la-noche"
      aria-label="Cronología musical de la boda"
    >
      <div className="b2b-arc-sticky">
        {/* Full-Bleed Scrubbed Photo-Wipe Stack */}
        <div className="b2b-arc-cinema">
          {PARTY_CHAPTERS.map((chapter, idx) => (
            <img
              key={chapter.id}
              ref={(el) => {
                photoRefs.current[idx] = el;
              }}
              src={chapter.image}
              alt={chapter.alt}
              width={1344}
              height={756}
              loading={idx <= 1 ? "eager" : "lazy"}
              className="b2b-arc-wipe-img"
              data-active={idx === activeIndex ? "true" : "false"}
              style={{ zIndex: idx + 1 }}
            />
          ))}
          <div className="b2b-arc-cinema-scrim" aria-hidden="true" />
        </div>

        {/* Minimal Editorial Overlay: Vertical Time Rail + Bottom-Left Narrative */}
        <div className="b2b-container b2b-arc-hud">
          <nav
            className="b2b-arc-rail"
            aria-label="Tramos horarios de la boda"
          >
            <div className="b2b-arc-rail-track" aria-hidden="true">
              <div ref={railFillRef} className="b2b-arc-rail-fill" />
            </div>
            {PARTY_CHAPTERS.map((chapter, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  aria-current={selected ? "step" : undefined}
                  className="b2b-arc-rail-btn"
                  data-active={selected ? "true" : "false"}
                  onClick={() => handleSelectChapter(idx)}
                >
                  <span>{chapter.time}</span>
                  <strong>{chapter.title}</strong>
                </button>
              );
            })}
          </nav>

          <div className="b2b-arc-copy" aria-live="polite">
            <p className="b2b-arc-chapter-time">
              {active.time} · {active.title}
            </p>
            <h2>{active.headline}</h2>
            <p className="b2b-arc-desc">{active.description}</p>
            <div className="b2b-arc-telemetry">
              <span>{active.db}</span>
              <span>{active.kelvin}</span>
              <span>{active.bpm}</span>
              <span>{active.mood}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
