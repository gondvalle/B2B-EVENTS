"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import { clamp, lerp } from "./b2b-motion";

type Props = {
  reducedMotion: boolean;
  onPastHero: (past: boolean) => void;
};

/**
 * 5-Plane Genuine-Alpha Occlusion Cinema Hero:
 *  Plane 1: Historic Spanish finca courtyard at blue hour (`s1-scene.webp`)
 *  Plane 2: Monumental `Syne` headline sandwiched BEHIND the DJ booth (`z: 2`)
 *  Plane 3: Fluted walnut DJ booth alpha cutout (`s1-mid.webp`, `z: 3`)
 *  Plane 4: Overhead 2700K micro-LED canopy ignition (`s3-canopy-light.webp`, `z: 4`)
 *  Plane 5: Silhouetted olive foreground branches (`s1-near.webp`, `z: 5`)
 *
 * Uses a single unified rAF loop for scroll + fine-pointer spring parallax
 * writing directly to DOM style properties (zero React re-renders per frame).
 */
export function B2BPartyHero({ reducedMotion, onPastHero }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const boothRef = useRef<HTMLDivElement>(null);
  const canopyRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) onPastHero(!entry.isIntersecting);
      },
      { threshold: 0.06 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onPastHero]);

  // Unified 120fps scroll-scrub + fine-pointer spring parallax loop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const resetStatic = () => {
      if (stageRef.current) stageRef.current.style.clipPath = "inset(0px round 0px)";
      if (bgRef.current) bgRef.current.style.transform = "scale(1.02)";
      if (titleRef.current) {
        titleRef.current.style.transform = "translate3d(0, 0, 0)";
        titleRef.current.style.opacity = "1";
      }
      if (boothRef.current) boothRef.current.style.transform = "scale(1)";
      if (canopyRef.current) canopyRef.current.style.opacity = "0.22";
      if (fgRef.current) {
        fgRef.current.style.transform = "scale(1.02)";
        fgRef.current.style.opacity = "1";
      }
      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = "1";
        beat2Ref.current.style.transform = "translate3d(0, 0, 0)";
        beat2Ref.current.style.pointerEvents = "auto";
      }
      if (scrollCueRef.current) scrollCueRef.current.style.opacity = "0";
    };

    const isMobile = window.matchMedia("(max-width: 959px)").matches;
    if (reducedMotion || isMobile) {
      resetStatic();
      return;
    }

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let targetP = 0;
    let curP = 0;
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;
    let rafId = 0;
    let running = false;

    const measureScroll = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const travel = Math.max(rect.height - vh, 1);
      targetP = clamp(-rect.top / travel, 0, 1);
    };

    const paint = () => {
      const p = curP;

      // 1. Far courtyard plate: subtle dolly-in + smallest pointer travel
      if (bgRef.current) {
        const s = 1.02 + p * 0.14;
        const x = -px * 6;
        const y = -py * 4;
        bgRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      }

      // 2. Monumental headline tucked behind DJ booth: glides down and dissolves cleanly behind booth before Beat 2
      if (titleRef.current) {
        const dropY = p * 260;
        const opacity = clamp(1 - (p - 0.06) / 0.28, 0, 1);
        const x = -px * 15;
        const y = dropY - py * 8;
        titleRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        titleRef.current.style.opacity = opacity.toFixed(3);
      }

      // 3. Walnut DJ booth alpha cutout: grounded at bottom center, foreground scale
      if (boothRef.current) {
        const s = 1 + p * 0.11;
        const x = -px * 24;
        const y = -py * 8;
        boothRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      }

      // 4. Micro-LED canopy ignition across the sky as user scrolls
      if (canopyRef.current) {
        const lit = clamp(0.08 + ((p - 0.1) / 0.48) * 0.86, 0.08, 0.94);
        canopyRef.current.style.opacity = lit.toFixed(3);
      }

      // 5. Olive foreground branches: fastest parallax & scale outward past the lens
      if (fgRef.current) {
        const s = 1.02 + p * 0.38;
        const op = clamp(1 - (p - 0.12) / 0.46, 0.04, 1);
        const x = -px * 44;
        const y = -py * 16;
        fgRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
        fgRef.current.style.opacity = op.toFixed(3);
      }

      // 6. Second narrative beat rising cleanly above the lit booth
      if (beat2Ref.current) {
        const beatIn = clamp((p - 0.44) / 0.24, 0, 1);
        const beatOut = clamp(1 - (p - 0.88) / 0.12, 0, 1);
        const op = beatIn * beatOut;
        const riseY = (1 - beatIn) * 32;
        beat2Ref.current.style.opacity = op.toFixed(3);
        beat2Ref.current.style.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0)`;
        beat2Ref.current.style.pointerEvents = op > 0.35 ? "auto" : "none";
      }

      // 7. Scroll prompt fades immediately once user starts scrubbing
      if (scrollCueRef.current) {
        const cueOp = clamp(1 - p / 0.09, 0, 1);
        scrollCueRef.current.style.opacity = cueOp.toFixed(3);
      }

      // 8. Gallery aperture framing exit (Sonder Studio exit)
      if (stageRef.current) {
        const exitT = clamp((p - 0.84) / 0.16, 0, 1);
        const inset = exitT * 26;
        const rad = exitT * 4;
        stageRef.current.style.clipPath = `inset(${inset.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      }
    };

    const tick = () => {
      curP = lerp(curP, targetP, 0.16);
      px = lerp(px, tx, 0.1);
      py = lerp(py, ty, 0.1);
      paint();

      const settled =
        Math.abs(targetP - curP) < 0.0007 &&
        Math.abs(tx - px) < 0.001 &&
        Math.abs(ty - py) < 0.001;

      if (settled) {
        curP = targetP;
        px = tx;
        py = ty;
        paint();
        running = false;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      measureScroll();
      kick();
    };

    const onPointerMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    };

    measureScroll();
    curP = targetP;
    paint();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="intro"
      className="b2b-hero"
      data-dark-band="true"
      aria-label="Portada B2B Events"
    >
      <div ref={stageRef} className="b2b-hero-stage">
        {/* Z-Plane 1: Historic Spanish Stone Finca Courtyard at Blue Hour */}
        <div ref={bgRef} className="b2b-hero-plane b2b-hero-plane--bg" aria-hidden="true">
          <img
            src="/b2b/layers/s1-scene.webp"
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            loading="eager"
            decoding="sync"
          />
        </div>

        <div className="b2b-hero-vignette" aria-hidden="true" />

        {/* Z-Plane 2: Monumental Typography SANDWICHED BEHIND the Walnut DJ Booth */}
        <div ref={titleRef} className="b2b-hero-plane b2b-hero-plane--title">
          <h1 className="b2b-hero-display" data-enter="true">
            <span>LA FIESTA</span>
            <span>DE VUESTRA VIDA</span>
          </h1>
        </div>

        {/* Z-Plane 3: Genuine Alpha Walnut DJ Booth Occluding the Lower Headline */}
        <div ref={boothRef} className="b2b-hero-plane b2b-hero-plane--booth" aria-hidden="true">
          <img
            src="/b2b/layers/s1-mid.webp"
            alt="Cabina artesanal de nogal americano con reproductores Pioneer CDJ en el patio de piedra"
            width={1920}
            height={1080}
            fetchPriority="high"
            loading="eager"
          />
        </div>

        {/* Z-Plane 4: Overhead 2700K Micro-LED Canopy Lighting Ignition */}
        <div ref={canopyRef} className="b2b-hero-plane b2b-hero-plane--canopy" aria-hidden="true">
          <img
            src="/b2b/layers/s3-canopy-light.webp"
            alt=""
            width={1920}
            height={1080}
            loading="eager"
          />
        </div>

        {/* Z-Plane 5: Genuine Alpha Silhouetted Olive Branches Framing Foreground */}
        <div ref={fgRef} className="b2b-hero-plane b2b-hero-plane--fg" aria-hidden="true">
          <img
            src="/b2b/layers/s1-near.webp"
            alt=""
            width={1920}
            height={1080}
            loading="eager"
          />
        </div>

        {/* Beat 2: Asymmetrical Editorial Split over Lit Courtyard Sky */}
        <div ref={beat2Ref} className="b2b-hero-beat2">
          <div className="b2b-hero-beat2-main">
            <span className="b2b-hero-beat2-kicker">
              01 · PRODUCCIÓN INTEGRAL EN FINCA
            </span>
            <p className="b2b-hero-beat2-copy">
              Tres zonas de sonido, cabina en nogal y luz cálida hasta las
              cinco.
            </p>
          </div>

          <a className="b2b-hero-editorial-cta" href="#monta-tu-fiesta">
            <span className="b2b-hero-cta-text">
              <strong>Montar vuestra pista</strong>
              <small>Luz, sonido y directo en tiempo real</small>
            </span>
            <span className="b2b-hero-cta-orb" aria-hidden="true">
              <ArrowDownRight size={17} />
            </span>
          </a>
        </div>

        {/* Quiet Scroll Cue */}
        <div ref={scrollCueRef} className="b2b-hero-cue" aria-hidden="true">
          <span>Desliza para entrar</span>
        </div>
      </div>
    </section>
  );
}
