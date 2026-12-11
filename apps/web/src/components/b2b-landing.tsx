"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Answers, ProductTemplate } from "@quilla/domain";
import {
  MUSIC_VIBES,
  WEDDING_EXTRAS,
  WEDDING_PACKS,
} from "../content/b2b-catalog";
import type { RateTable } from "../content/quote";
import { formatEur } from "./b2b-motion";
import {
  B2BLivePartyBuilder,
  type SelectedConfig,
} from "./b2b-live-party-builder";
import { B2BPacksShowcase } from "./b2b-packs-showcase";
import { B2BPartyArc } from "./b2b-party-arc";
import { B2BPartyHero } from "./b2b-party-hero";
import { B2BPromisesAndClose } from "./b2b-promises-and-close";
import { B2BVinylVibes } from "./b2b-vinyl-vibes";
import { QuoteCalculator } from "./quote-calculator";
import "./b2b-landing.css";

type Props = {
  cardPayments?: boolean;
  template: ProductTemplate;
  quote: { initial: Answers; today: string; href: string };
  rates?: RateTable;
};

export function B2BLanding({
  template,
  quote,
  cardPayments = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [pastHero, setPastHero] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedPackId, setSelectedPackId] = useState<string>("firma");
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [selectedVibeId, setSelectedVibeId] = useState<string>(MUSIC_VIBES[0]!.id);
  const [lastActionToast, setLastActionToast] = useState<string | null>(null);
  const [dialogConfig, setDialogConfig] = useState<SelectedConfig | null>(null);

  const customerEntry = "/login?demo=customer";
  const teamEntry = "/login?demo=team";

  const handlePastHero = useCallback((past: boolean) => {
    setPastHero(past);
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setLastActionToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setLastActionToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forcedRM = params.get("reducedMotion") === "1";
    setReducedMotion(forcedRM || mq.matches);

    const onChange = (e: MediaQueryListEvent) => {
      if (!forcedRM) setReducedMotion(e.matches);
    };
    mq.addEventListener("change", onChange);

    return () => {
      mq.removeEventListener("change", onChange);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activePack =
    WEDDING_PACKS.find((p) => p.id === selectedPackId) ?? WEDDING_PACKS[1]!;

  const activeVibe =
    MUSIC_VIBES.find((v) => v.id === selectedVibeId) ?? MUSIC_VIBES[0]!;

  const includedSet = useMemo(
    () => new Set(activePack.includedExtraIds),
    [activePack],
  );

  const addedExtras = useMemo(
    () =>
      WEDDING_EXTRAS.filter(
        (e) => selectedExtraIds.includes(e.id) && !includedSet.has(e.id),
      ),
    [selectedExtraIds, includedSet],
  );

  const totalEur =
    activePack.priceEur + addedExtras.reduce((sum, e) => sum + e.priceEur, 0);

  const handleSelectPack = (packId: string, scrollToBuilder = false) => {
    const pack = WEDDING_PACKS.find((p) => p.id === packId);
    setSelectedPackId(packId);
    if (pack) showToast(`CARGADO: ${pack.name.toUpperCase()}`);
    if (scrollToBuilder) {
      document
        .getElementById("monta-tu-fiesta")
        ?.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
    }
  };

  const handleToggleExtra = (extraId: string) => {
    if (includedSet.has(extraId)) return;
    const extra = WEDDING_EXTRAS.find((e) => e.id === extraId);
    const adding = !selectedExtraIds.includes(extraId);
    setSelectedExtraIds((prev) =>
      adding ? [...prev, extraId] : prev.filter((id) => id !== extraId),
    );
    if (extra) {
      showToast(adding ? `ON · ${extra.name}` : `OFF · ${extra.name}`);
    }
  };

  const handleClearExtras = () => {
    setSelectedExtraIds([]);
    showToast("EXTRAS REINICIADOS");
  };

  const openQuoteModal = (config?: SelectedConfig) => {
    setDialogConfig(
      config ?? {
        pack: activePack,
        extras: addedExtras,
        totalEur,
        vibeTitle: activeVibe.title,
      },
    );
    dialogRef.current?.showModal();
  };

  const closeQuoteModal = () => {
    dialogRef.current?.close();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div
      className="b2b-root"
      lang="es"
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <a className="b2b-skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>

      {/* Minimal Fixed Architectural Header (replaces floating pill nav & obstructing bottom dock) */}
      <header className="b2b-topbar" data-scrolled={pastHero ? "true" : "false"}>
        <div className="b2b-container b2b-topbar-inner">
          <a href="#intro" className="b2b-wordmark">
            B2B EVENTS
          </a>

          <nav className="b2b-nav-links" aria-label="Secciones principales">
            <a href="#la-noche">La noche</a>
            <a href="#packs">Montajes</a>
            <a href="#monta-tu-fiesta">Escenario</a>
            <a href="#musica">Música</a>
          </nav>

          <div className="b2b-nav-actions">
            {pastHero && (
              <span className="b2b-nav-estimate" aria-label="Estimación actual">
                {formatEur(totalEur)}
              </span>
            )}
            <Link className="b2b-nav-client" href={customerEntry}>
              Acceso
            </Link>
            <button
              type="button"
              className="b2b-rect-btn b2b-rect-btn--nav"
              onClick={() => openQuoteModal()}
            >
              Consultar fecha
            </button>
          </div>
        </div>
      </header>

      {/* ACT I: 5-Plane Genuine-Alpha Occlusion Cinema Hero */}
      <B2BPartyHero
        reducedMotion={reducedMotion}
        onPastHero={handlePastHero}
      />

      <main className="b2b-main" id="contenido-principal">
        {/* ACT II: Full-Bleed Scroll-Scrubbed Photo-Wipe Cinema */}
        <B2BPartyArc reducedMotion={reducedMotion} />

        {/* ACT III: Gallery Chalk Architectural Spec Table */}
        <B2BPacksShowcase
          selectedPackId={selectedPackId}
          onSelectPack={handleSelectPack}
          onQuickQuote={(pack) =>
            openQuoteModal({
              pack,
              extras: [],
              totalEur: pack.priceEur,
              vibeTitle: activeVibe.title,
            })
          }
        />

        {/* ACT IV: Photorealistic Courtyard Lighting Console */}
        <B2BLivePartyBuilder
          selectedPackId={selectedPackId}
          onSelectPack={(id) => handleSelectPack(id, false)}
          selectedExtraIds={selectedExtraIds}
          onToggleExtra={handleToggleExtra}
          onClearExtras={handleClearExtras}
          lastActionToast={lastActionToast}
          activeVibeTitle={activeVibe.title}
          onRequestQuote={(cfg) => openQuoteModal(cfg)}
          reducedMotion={reducedMotion}
        />

        {/* ACT V: Unboxed 12" Direct-Manipulation Vinyl Studio */}
        <B2BVinylVibes
          selectedVibeId={selectedVibeId}
          onSelectVibe={setSelectedVibeId}
          reducedMotion={reducedMotion}
        />

        {/* ACT VI: Craftsmanship, FAQ & Quiet Architectural Close */}
        <B2BPromisesAndClose
          onOpenQuote={() => openQuoteModal()}
          onScrollToTop={scrollToTop}
          customerEntry={customerEntry}
          teamEntry={teamEntry}
          cardPayments={cardPayments}
        />
      </main>

      {/* Quote Modal preserving real QuoteCalculator & sessionStorage handoff */}
      <QuoteDialog
        dialogRef={dialogRef}
        template={template}
        quote={quote}
        selectedConfig={dialogConfig}
        onClose={closeQuoteModal}
      />
    </div>
  );
}

function QuoteDialog({
  dialogRef,
  template,
  quote,
  selectedConfig,
  onClose,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  template: ProductTemplate;
  quote: { initial: Answers; today: string; href: string };
  selectedConfig: SelectedConfig | null;
  onClose: () => void;
}) {
  return (
    <dialog
      ref={dialogRef}
      className="b2b-dialog"
      aria-label="Solicitar presupuesto en B2B Events"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="b2b-dialog-head">
        <span>Consultar disponibilidad</span>
        <button
          type="button"
          className="b2b-dialog-close"
          onClick={onClose}
          aria-label="Cerrar ventana"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="b2b-dialog-body">
        {selectedConfig && (
          <div className="b2b-dialog-summary">
            <div>
              <strong>{selectedConfig.pack.name}</strong>
              <span>
                {selectedConfig.extras.length > 0
                  ? `+ ${selectedConfig.extras.map((e) => e.name).join(" · ")}`
                  : selectedConfig.vibeTitle
                    ? `Estilo: ${selectedConfig.vibeTitle}`
                    : "Configuración base del pack"}
              </span>
            </div>
            <b>{formatEur(selectedConfig.totalEur)}</b>
          </div>
        )}
        <QuoteCalculator
          template={template}
          initial={quote.initial}
          today={quote.today}
          href={quote.href}
          hidePricePreview={Boolean(selectedConfig)}
        />
      </div>
    </dialog>
  );
}
