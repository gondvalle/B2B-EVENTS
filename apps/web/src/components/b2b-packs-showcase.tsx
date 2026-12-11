"use client";

import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { WEDDING_PACKS, type WeddingPack } from "../content/b2b-catalog";
import { formatEur } from "./b2b-motion";

type Props = {
  selectedPackId: string;
  onSelectPack: (packId: string, scrollToBuilder: boolean) => void;
  onQuickQuote: (pack: WeddingPack) => void;
};

export function B2BPacksShowcase({
  selectedPackId,
  onSelectPack,
  onQuickQuote,
}: Props) {
  return (
    <section className="b2b-section b2b-packs-section" id="packs">
      <div className="b2b-container">
        <div className="b2b-packs-head">
          <h2>Tres montajes cerrados</h2>
          <p className="b2b-packs-note">
            Tarifas orientativas de muestra sin cobros en línea. Carga cualquier
            base en el escenario inferior para encender extras por separado.
          </p>
        </div>

        <div className="b2b-packs-table">
          {WEDDING_PACKS.map((pack) => {
            const isSelected = pack.id === selectedPackId;
            const isFeatured = pack.id === "firma";

            return (
              <article
                key={pack.id}
                className="b2b-pack-col"
                data-featured={isFeatured ? "true" : "false"}
                data-selected={isSelected ? "true" : "false"}
              >
                <div className="b2b-pack-meta">
                  <span>{pack.note ?? pack.duration}</span>
                  <span>{pack.idealFor}</span>
                </div>

                <div className="b2b-pack-title">
                  <h3>{pack.name}</h3>
                  <p>{pack.subtitle}</p>
                </div>

                <div className="b2b-pack-price">
                  <strong>{formatEur(pack.priceEur)}</strong>
                  <span>Orientativo sin cobro web</span>
                </div>

                <ul className="b2b-pack-list">
                  {pack.features.map((feat) => (
                    <li key={feat}>
                      <Check size={14} aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="b2b-pack-actions">
                  <button
                    type="button"
                    className={
                      isSelected
                        ? "b2b-rect-btn b2b-rect-btn--accent"
                        : isFeatured
                          ? "b2b-rect-btn b2b-rect-btn--light"
                          : "b2b-rect-btn b2b-rect-btn--dark"
                    }
                    onClick={() => onSelectPack(pack.id, true)}
                  >
                    {isSelected
                      ? "Personalizar en el patio"
                      : "Cargar en el patio"}
                    <ArrowDown size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="b2b-pack-link"
                    onClick={() => onQuickQuote(pack)}
                  >
                    Consultar fecha directa
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
