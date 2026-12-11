"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  MoveHorizontal,
  RotateCcw,
  SplitSquareVertical,
  Zap,
} from "lucide-react";
import {
  WEDDING_EXTRAS,
  WEDDING_PACKS,
  type WeddingExtra,
  type WeddingPack,
} from "../content/b2b-catalog";
import {
  type CourtyardState,
  createCourtyardRenderer,
} from "./b2b-courtyard-engine";
import { clamp, formatEur } from "./b2b-motion";

export type SelectedConfig = {
  pack: WeddingPack;
  extras: WeddingExtra[];
  totalEur: number;
  vibeTitle?: string;
};

const CHANNELS: {
  code: string;
  label: string;
  extraIds: string[];
}[] = [
  {
    code: "01",
    label: "SONIDO",
    extraIds: ["sonido-ceremonia", "sonido-coctel", "refuerzo-sub"],
  },
  {
    code: "02",
    label: "ILUMINACIÓN",
    extraIds: ["uplighting-finca", "micro-leds", "bolas-espejos"],
  },
  {
    code: "03",
    label: "DIRECTO",
    extraIds: ["saxo-live", "violin-live", "hora-loca-show"],
  },
  {
    code: "04",
    label: "EFECTOS",
    extraIds: ["fuego-frio", "confeti-oro", "hora-extra"],
  },
];

export function B2BLivePartyBuilder({
  selectedPackId,
  onSelectPack,
  selectedExtraIds,
  onToggleExtra,
  onClearExtras,
  lastActionToast,
  activeVibeTitle,
  onRequestQuote,
  reducedMotion,
}: {
  selectedPackId: string;
  onSelectPack: (packId: string) => void;
  selectedExtraIds: string[];
  onToggleExtra: (extraId: string) => void;
  onClearExtras: () => void;
  lastActionToast: string | null;
  activeVibeTitle: string;
  onRequestQuote: (config: SelectedConfig) => void;
  reducedMotion: boolean;
}) {
  const [climaxActive, setClimaxActive] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [inspectedExtraId, setInspectedExtraId] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<{ redraw: () => void; destroy: () => void } | null>(
    null,
  );
  const climaxTimerRef = useRef<number | null>(null);

  const activePack =
    WEDDING_PACKS.find((p) => p.id === selectedPackId) ?? WEDDING_PACKS[1]!;

  const includedSet = useMemo(
    () => new Set(activePack.includedExtraIds),
    [activePack],
  );

  const extraById = useMemo(
    () => new Map(WEDDING_EXTRAS.map((e) => [e.id, e])),
    [],
  );

  const addedExtras = useMemo(
    () =>
      WEDDING_EXTRAS.filter(
        (e) => selectedExtraIds.includes(e.id) && !includedSet.has(e.id),
      ),
    [selectedExtraIds, includedSet],
  );

  const effectiveSet = useMemo(
    () => new Set([...activePack.includedExtraIds, ...selectedExtraIds]),
    [activePack, selectedExtraIds],
  );

  const totalEur =
    activePack.priceEur +
    addedExtras.reduce((sum, e) => sum + e.priceEur, 0);

  const hasCeremonia = effectiveSet.has("sonido-ceremonia");
  const hasCoctel = effectiveSet.has("sonido-coctel");
  const hasSub = effectiveSet.has("refuerzo-sub");
  const hasMicroLeds = effectiveSet.has("micro-leds");
  const hasBolas = effectiveSet.has("bolas-espejos");
  const hasUplight = effectiveSet.has("uplighting-finca");
  const hasSaxo = effectiveSet.has("saxo-live");
  const hasViolin = effectiveSet.has("violin-live");
  const hasHoraLoca = effectiveSet.has("hora-loca-show");
  const hasFuego = effectiveSet.has("fuego-frio");
  const hasConfeti = effectiveSet.has("confeti-oro");
  const hasHoraExtra = effectiveSet.has("hora-extra");

  const hasAnyVisualModule =
    hasCeremonia ||
    hasCoctel ||
    hasSub ||
    hasUplight ||
    hasMicroLeds ||
    hasBolas ||
    hasSaxo ||
    hasViolin ||
    hasHoraLoca ||
    hasFuego ||
    hasConfeti ||
    hasHoraExtra ||
    climaxActive;

  const courtyardState: CourtyardState = useMemo(
    () => ({
      ceremonia: hasCeremonia,
      coctel: hasCoctel,
      sub: hasSub,
      uplight: hasUplight,
      microLeds: hasMicroLeds,
      bolas: hasBolas,
      saxo: hasSaxo,
      violin: hasViolin,
      horaLoca: hasHoraLoca,
      fuego: hasFuego,
      confeti: hasConfeti,
      horaExtra: hasHoraExtra,
      climax: climaxActive,
      splitX: compareMode ? splitPct / 100 : null,
    }),
    [
      hasCeremonia,
      hasCoctel,
      hasSub,
      hasUplight,
      hasMicroLeds,
      hasBolas,
      hasSaxo,
      hasViolin,
      hasHoraLoca,
      hasFuego,
      hasConfeti,
      hasHoraExtra,
      climaxActive,
      compareMode,
      splitPct,
    ],
  );

  const stateRef = useRef<CourtyardState>(courtyardState);
  stateRef.current = courtyardState;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = createCourtyardRenderer(canvas, () => stateRef.current, {
      reducedMotion,
    });
    rendererRef.current = ctrl;
    return () => {
      ctrl.destroy();
      rendererRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      rendererRef.current?.redraw();
    }
  }, [courtyardState, reducedMotion]);

  useEffect(() => {
    if (!hasAnyVisualModule && compareMode) {
      setCompareMode(false);
    }
  }, [hasAnyVisualModule, compareMode]);

  useEffect(() => {
    return () => {
      if (climaxTimerRef.current) window.clearTimeout(climaxTimerRef.current);
    };
  }, []);

  const triggerClimax = () => {
    if (climaxTimerRef.current) window.clearTimeout(climaxTimerRef.current);
    setClimaxActive(true);
    climaxTimerRef.current = window.setTimeout(() => {
      setClimaxActive(false);
    }, 4800);
  };

  const updateSplitFromClientX = (clientX: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = clamp(((clientX - rect.left) / rect.width) * 100, 8, 92);
    setSplitPct(pct);
  };

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!compareMode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!compareMode || !e.buttons) return;
    updateSplitFromClientX(e.clientX);
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!compareMode) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplitPct((v) => clamp(v - 4, 8, 92));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplitPct((v) => clamp(v + 4, 8, 92));
    }
  };

  const activeSummaryTags = useMemo(() => {
    const tags = ["CABINA NOGAL", "SONIDO PISTA"];
    if (hasCeremonia) tags.push("CEREMONIA +2 MICROS");
    if (hasCoctel) tags.push("JARDÍN CÓCTEL");
    if (hasSub) tags.push('DOBLE SUB 18"');
    if (hasUplight) tags.push("12 FOCOS OLIVOS");
    if (hasMicroLeds) tags.push("CIELO MICRO-LED");
    if (hasBolas) tags.push("TRUSS + BOLAS");
    if (hasSaxo) tags.push("SAXO LIVE");
    if (hasViolin) tags.push("VIOLÍN LIVE");
    if (hasHoraLoca || climaxActive) tags.push("PERCUSIÓN + CO₂");
    if (hasFuego || climaxActive) tags.push("FUEGO FRÍO");
    if (hasConfeti || climaxActive) tags.push("CONFETI ORO");
    if (hasHoraExtra) tags.push("CIERRE 05:00");
    return tags;
  }, [
    hasCeremonia,
    hasCoctel,
    hasSub,
    hasUplight,
    hasMicroLeds,
    hasBolas,
    hasSaxo,
    hasViolin,
    hasHoraLoca,
    hasFuego,
    hasConfeti,
    hasHoraExtra,
    climaxActive,
  ]);

  const inspectedExtra = inspectedExtraId
    ? extraById.get(inspectedExtraId) ?? null
    : null;

  return (
    <section
      className="b2b-section b2b-builder-section"
      data-dark-band="true"
      id="monta-tu-fiesta"
    >
      <div className="b2b-container">
        <div className="b2b-builder-head">
          <h2>Prueba la luz y el sonido en la finca</h2>
          <p className="b2b-builder-sub">
            Activa cada módulo en la consola inferior de cuatro canales para sumar
            estructura, luces, músicos y efectos sobre la finca.
          </p>
        </div>

        {/* Hairline Pack Selector + Stage Action Controls */}
        <div className="b2b-stage-bar">
          <div
            className="b2b-stage-packs"
            role="group"
            aria-label="Cambiar pack base"
          >
            {WEDDING_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                data-active={pack.id === activePack.id ? "true" : "false"}
                onClick={() => onSelectPack(pack.id)}
              >
                <span>{pack.name}</span>
                <b>{formatEur(pack.priceEur)}</b>
              </button>
            ))}
          </div>

          <div className="b2b-stage-actions">
            <button
              type="button"
              className="b2b-compare-toggle"
              aria-pressed={compareMode}
              data-active={compareMode ? "true" : "false"}
              disabled={!hasAnyVisualModule}
              onClick={() => {
                setCompareMode((v) => !v);
                setSplitPct(50);
              }}
            >
              <SplitSquareVertical size={14} aria-hidden="true" />
              {compareMode
                ? "Salir de comparación"
                : "Comparar antes / después"}
            </button>

            <button
              type="button"
              className="b2b-rect-btn b2b-rect-btn--console"
              aria-pressed={climaxActive}
              data-lit={climaxActive ? "true" : "false"}
              onClick={triggerClimax}
            >
              <Zap size={14} aria-hidden="true" />
              {climaxActive ? "Clímax encendido" : "Disparar clímax"}
            </button>
          </div>
        </div>

        {/* Full-Width Single-Viewport Cinema Courtyard + 4-Channel Hardware Desk */}
        <div className="b2b-console-shell">
          <div className="b2b-stage-sticky-mobile">
            <div className="b2b-cinema-frame">
              <div
                ref={viewportRef}
                className="b2b-stage-viewport"
                role="img"
                aria-label={`Simulación física en patio con ${activePack.name} y ${activeSummaryTags.join(", ")}`}
              >
                <img
                  src="/b2b/editorial/stage-finca-base.webp"
                  alt="Patio histórico de finca al anochecer con cabina de nogal, sonido principal y pista de madera"
                  width={1344}
                  height={756}
                  loading="eager"
                  className="b2b-stage-base-img"
                />

                <canvas
                  ref={canvasRef}
                  className="b2b-stage-canvas"
                  aria-hidden="true"
                />

                {compareMode && (
                  <>
                    <span className="b2b-compare-tag b2b-compare-tag--left">
                      SIN PRODUCCIÓN
                    </span>
                    <span className="b2b-compare-tag b2b-compare-tag--right">
                      TU MONTAJE
                    </span>

                    <div
                      role="slider"
                      tabIndex={0}
                      aria-label="Comparador antes y después del montaje en el patio"
                      aria-valuemin={8}
                      aria-valuemax={92}
                      aria-valuenow={Math.round(splitPct)}
                      className="b2b-compare-divider"
                      style={{ left: `${splitPct}%` }}
                      onPointerDown={handleSliderPointerDown}
                      onPointerMove={handleSliderPointerMove}
                      onKeyDown={handleSliderKeyDown}
                    >
                      <span className="b2b-compare-knob" aria-hidden="true">
                        <MoveHorizontal size={14} />
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 4-Channel Studio Production Desk (Zero SaaS Switches) */}
          <div className="b2b-console-desk" id="extras">
            <div className="b2b-channels-grid">
              {CHANNELS.map((ch) => (
                <div key={ch.code} className="b2b-channel-col">
                  <div className="b2b-channel-head">
                    <span>{ch.code}</span>
                    <strong>{ch.label}</strong>
                  </div>

                  <div className="b2b-channel-keys">
                    {ch.extraIds.map((id) => {
                      const extra = extraById.get(id);
                      if (!extra) return null;
                      const included = includedSet.has(extra.id);
                      const selected =
                        included || selectedExtraIds.includes(extra.id);

                      return (
                        <button
                          key={extra.id}
                          type="button"
                          role="checkbox"
                          aria-checked={selected}
                          aria-disabled={included}
                          className="b2b-cue-key"
                          data-selected={selected ? "true" : "false"}
                          data-included={included ? "true" : "false"}
                          onMouseEnter={() => setInspectedExtraId(extra.id)}
                          onMouseLeave={() => setInspectedExtraId(null)}
                          onFocus={() => setInspectedExtraId(extra.id)}
                          onBlur={() => setInspectedExtraId(null)}
                          onClick={() => onToggleExtra(extra.id)}
                        >
                          <span className="b2b-cue-bar" aria-hidden="true" />
                          <span className="b2b-cue-name">{extra.name}</span>
                          <span className="b2b-cue-price">
                            {included ? (
                              <>
                                <Check size={11} aria-hidden="true" /> INCL.
                              </>
                            ) : (
                              `+${formatEur(extra.priceEur)}`
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Integrated Master Readout & Estimate Strip */}
            <div className="b2b-console-master">
              <div className="b2b-console-readout" aria-live="polite">
                <div className="b2b-console-readout-top">
                  <span className="b2b-stage-clock-tag">
                    {hasHoraExtra ? "CIERRE 05:00" : "BARRA LIBRE 04:00"}
                  </span>
                  {addedExtras.length > 0 && (
                    <button
                      type="button"
                      className="b2b-clear-btn"
                      onClick={onClearExtras}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      Reiniciar ({addedExtras.length})
                    </button>
                  )}
                </div>
                <p className="b2b-console-detail">
                  {inspectedExtra
                    ? `${inspectedExtra.name} — ${inspectedExtra.detail}`
                    : (lastActionToast ?? activeSummaryTags.join("  ·  "))}
                </p>
              </div>

              <div className="b2b-console-cta-group">
                <div className="b2b-estimate-total">
                  <span>{activePack.name}</span>
                  <strong>{formatEur(totalEur)}</strong>
                </div>

                <button
                  type="button"
                  className="b2b-rect-btn b2b-rect-btn--light"
                  onClick={() =>
                    onRequestQuote({
                      pack: activePack,
                      extras: addedExtras,
                      totalEur,
                      vibeTitle: activeVibeTitle,
                    })
                  }
                >
                  Comprobar fecha con este montaje
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
