"use client";

import { useEffect, useRef, useState } from "react";
import { Disc3, Pause, Play } from "lucide-react";
import { MUSIC_VIBES, type MusicVibe } from "../content/b2b-catalog";

/**
 * Act V: Unboxed 12" Vinyl Studio Selector.
 * True 1:1 Pointer Events dragging with angular inertia + accessible Play/Pause.
 * Zero nested cards, zero pill buttons.
 */
export function B2BVinylVibes({
  selectedVibeId,
  onSelectVibe,
  reducedMotion,
}: {
  selectedVibeId: string;
  onSelectVibe: (vibeId: string) => void;
  reducedMotion: boolean;
}) {
  const [isPlaying, setIsPlaying] = useState(!reducedMotion);
  const [isDragging, setIsDragging] = useState(false);
  const [vibeSwapping, setVibeSwapping] = useState(false);

  const vinylRef = useRef<HTMLDivElement>(null);
  const swapTimerRef = useRef<number | null>(null);
  const physicsRef = useRef({
    angle: 0,
    velocity: 0,
    dragging: false,
    startPointerAngle: 0,
    startDiskAngle: 0,
    lastPointerAngle: 0,
    lastTime: 0,
    playing: !reducedMotion,
  });

  useEffect(() => {
    physicsRef.current.playing = isPlaying && !reducedMotion;
  }, [isPlaying, reducedMotion]);

  useEffect(() => {
    setIsPlaying(!reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = vinylRef.current;
    if (!el) return;

    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastNow, 48);
      lastNow = now;
      const ph = physicsRef.current;

      if (!ph.dragging) {
        const baseVel = ph.playing ? 0.022 : 0;
        if (Math.abs(ph.velocity - baseVel) > 0.0005) {
          ph.velocity += (baseVel - ph.velocity) * Math.min(1, dt * 0.0045);
        } else {
          ph.velocity = baseVel;
        }
        ph.angle = (ph.angle + ph.velocity * dt) % 3600;
        el.style.transform = `rotate(${ph.angle.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const getPointerAngle = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  };

  const shortestDelta = (next: number, prev: number) => {
    let diff = next - prev;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pointerAngle = getPointerAngle(e);
    const ph = physicsRef.current;
    ph.dragging = true;
    ph.startPointerAngle = pointerAngle;
    ph.startDiskAngle = ph.angle;
    ph.lastPointerAngle = pointerAngle;
    ph.lastTime = performance.now();
    ph.velocity = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ph = physicsRef.current;
    if (!ph.dragging || !vinylRef.current) return;
    const now = performance.now();
    const pointerAngle = getPointerAngle(e);
    const deltaSinceStart = shortestDelta(pointerAngle, ph.startPointerAngle);
    const stepDelta = shortestDelta(pointerAngle, ph.lastPointerAngle);
    const dt = Math.max(now - ph.lastTime, 4);

    ph.angle = ph.startDiskAngle + deltaSinceStart;
    ph.velocity = Math.max(-0.85, Math.min(0.85, stepDelta / dt));
    ph.lastPointerAngle = pointerAngle;
    ph.lastTime = now;

    vinylRef.current.style.transform = `rotate(${ph.angle.toFixed(2)}deg)`;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const ph = physicsRef.current;
    if (!ph.dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    ph.dragging = false;
    setIsDragging(false);
  };

  const handleSelect = (vibe: MusicVibe) => {
    if (vibe.id === selectedVibeId) return;
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    onSelectVibe(vibe.id);
    if (!reducedMotion) {
      setVibeSwapping(true);
      physicsRef.current.velocity = 0.14;
      swapTimerRef.current = window.setTimeout(() => setVibeSwapping(false), 300);
    }
  };

  const activeVibe =
    MUSIC_VIBES.find((v) => v.id === selectedVibeId) ?? MUSIC_VIBES[0]!;

  return (
    <section className="b2b-section b2b-music-section" id="musica">
      <div className="b2b-container">
        <div className="b2b-music-head">
          <h2>Cinco registros musicales</h2>
          <p className="b2b-music-sub">
            Sin playlists enlatadas ni pausas. Selecciona un bloque o gira el
            vinilo directamente con el dedo o el ratón.
          </p>
        </div>

        {/* Bare Hairline Register Tabs */}
        <div
          className="b2b-vibe-shelf"
          role="tablist"
          aria-label="Estilos musicales en vinilo"
        >
          {MUSIC_VIBES.map((vibe) => {
            const active = vibe.id === activeVibe.id;
            return (
              <button
                key={vibe.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="b2b-vibe-btn"
                data-active={active ? "true" : "false"}
                onClick={() => handleSelect(vibe)}
              >
                <small>{vibe.bpm}</small>
                <strong>{vibe.handwritten}</strong>
              </button>
            );
          })}
        </div>

        {/* Unboxed 2-Column Studio Spread */}
        <div
          className="b2b-vibe-stage"
          role="tabpanel"
          aria-label={activeVibe.title}
        >
          <div className="b2b-vibe-turntable-wrap">
            <div
              className="b2b-vibe-turntable"
              data-dragging={isDragging ? "true" : "false"}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              aria-label="Plato giratorio interactivo: arrastra para girar el vinilo"
            >
              <div className="b2b-vibe-platter-well">
                <div
                  ref={vinylRef}
                  className="b2b-vibe-vinyl"
                  style={{
                    backgroundColor: activeVibe.vinylColor,
                    borderColor: activeVibe.vinylRing,
                  }}
                >
                  <div className="b2b-vibe-grooves" />
                  <div className="b2b-vibe-specular" />
                  <div
                    className="b2b-vibe-label"
                    style={{ backgroundColor: activeVibe.labelBg }}
                  >
                    <small>{activeVibe.code}</small>
                    <i className="b2b-vibe-spindle" />
                    <div className="b2b-vibe-label-foot">
                      <strong>{activeVibe.handwritten}</strong>
                      <span>{activeVibe.bpm}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="b2b-vibe-arm"
                data-playing={isPlaying && !vibeSwapping ? "true" : "false"}
                aria-hidden="true"
              >
                <span />
              </div>
            </div>

            <div className="b2b-vibe-controls">
              <button
                type="button"
                className="b2b-rect-btn b2b-rect-btn--outline-dark"
                aria-pressed={isPlaying}
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? (
                  <>
                    <Pause size={14} aria-hidden="true" /> Pausar plato
                  </>
                ) : (
                  <>
                    <Play size={14} aria-hidden="true" /> Girar plato
                  </>
                )}
              </button>
              <span className="b2b-vibe-drag-hint">
                {reducedMotion ? "Modo estático" : "Arrastra el vinilo 1:1"}
              </span>
            </div>
          </div>

          <div className="b2b-vibe-info">
            <span className="b2b-vibe-code">
              <Disc3 size={14} aria-hidden="true" /> {activeVibe.code} ·{" "}
              {activeVibe.bpm}
            </span>
            <h3>{activeVibe.title}</h3>
            <p className="b2b-vibe-desc">{activeVibe.description}</p>

            <div className="b2b-vibe-tracks">
              <span>Referencia de mezcla</span>
              <ul>
                {activeVibe.tracks.map((track) => (
                  <li key={track}>{track}</li>
                ))}
              </ul>
            </div>

            <p className="b2b-vibe-note">{activeVibe.mixingNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
