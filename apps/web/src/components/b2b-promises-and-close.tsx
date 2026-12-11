"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CORE_PROMISES, WEDDING_FAQS } from "../content/b2b-catalog";
import { demoNotice } from "../content/product";

type Props = {
  onOpenQuote: () => void;
  onScrollToTop: () => void;
  customerEntry: string;
  teamEntry: string;
  cardPayments: boolean;
};

export function B2BPromisesAndClose({
  onOpenQuote,
  onScrollToTop,
  customerEntry,
  teamEntry,
  cardPayments,
}: Props) {
  return (
    <>
      {/* Craftsmanship Spread (zero captions under images) */}
      <section className="b2b-section b2b-promises-section" data-dark-band="true">
        <div className="b2b-container b2b-promises-layout">
          <div className="b2b-promises-media">
            <img
              src="/b2b/editorial/craft-booth-macro.webp"
              alt="Detalle artesanal de la cabina de nogal y latón con reproductores Pioneer CDJ-3000"
              width={1152}
              height={864}
              loading="lazy"
            />
          </div>

          <div className="b2b-promises-col">
            <h2>Cómo trabajamos en la finca</h2>

            <div className="b2b-promises-list">
              {CORE_PROMISES.map((item) => (
                <article className="b2b-promise-item" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Ruled FAQ */}
      <section className="b2b-section b2b-faq-section" id="faq">
        <div className="b2b-container b2b-faq-grid">
          <div className="b2b-faq-head">
            <h2>Antes de reservar fecha</h2>
            <p>
              Lo que casi todas las parejas nos preguntan antes de bloquear su
              día.
            </p>
          </div>

          <div className="b2b-faq-list">
            {WEDDING_FAQS.map((item) => (
              <details className="b2b-faq-item" key={item.q}>
                <summary>
                  <span>{item.q}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Unboxed Full-Bleed Resolved Closing */}
      <section
        className="b2b-section b2b-close-section"
        data-dark-band="true"
        id="cierre"
      >
        <div className="b2b-close-bg" aria-hidden="true">
          <img
            src="/b2b/editorial/arc-03-banquete.webp"
            alt=""
            width={1344}
            height={756}
            loading="lazy"
          />
          <div className="b2b-close-scrim" />
        </div>

        <div className="b2b-container b2b-close-inner">
          <div className="b2b-close-copy">
            <h2>Dinos el día y la finca.</h2>
            <p className="b2b-close-sub">
              Revisamos disponibilidad real, estudiamos la acústica del espacio
              y te enviamos una propuesta cerrada sin ningún cobro en línea.
            </p>
          </div>

          <div className="b2b-close-actions">
            <button
              type="button"
              className="b2b-rect-btn b2b-rect-btn--light"
              onClick={onOpenQuote}
            >
              Consultar disponibilidad
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Grounded Architectural Footer */}
      <footer className="b2b-footer" data-dark-band="true">
        <div className="b2b-container b2b-footer-grid">
          <div className="b2b-footer-brand">
            <button
              type="button"
              className="b2b-footer-wordmark"
              onClick={onScrollToTop}
            >
              B2B EVENTS
            </button>
            <p>
              DJ, sonido por zonas, iluminación cálida y hora loca para bodas y
              celebraciones privadas.
            </p>
            <small>
              {cardPayments
                ? demoNotice.replace("sin pagos en línea", "pago con tarjeta")
                : demoNotice}
            </small>
          </div>

          <nav className="b2b-footer-cols" aria-label="Pie de página">
            <div>
              <strong>La fiesta</strong>
              <a href="#la-noche">La noche</a>
              <a href="#packs">Montajes</a>
              <a href="#monta-tu-fiesta">Escenario en finca</a>
              <a href="#musica">Estilos en vinilo</a>
            </div>
            <div>
              <strong>Acceso</strong>
              <Link href={customerEntry}>Área de clientes</Link>
              <Link href={teamEntry}>Acceso equipo</Link>
              <Link href="/register">Crear cuenta</Link>
            </div>
            <div>
              <strong>Información</strong>
              <Link href="/privacidad">Privacidad</Link>
              <Link href="/condiciones">Condiciones</Link>
              <a href="#faq">Dudas frecuentes</a>
            </div>
          </nav>
        </div>
      </footer>
    </>
  );
}
