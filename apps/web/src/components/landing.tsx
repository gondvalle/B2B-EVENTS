import type { Answers, ProductTemplate } from "@quilla/domain";
import type { RateTable } from "../content/quote";
import { B2BLanding } from "./b2b-landing";

type Capture = {
  file: string;
  title: string;
  caption: string;
  alt: string;
  src: string | null;
};

export function Landing({
  template,
  quote,
  rates,
  cardPayments = false,
}: {
  /** True when payments are collected by card instead of simulated. */
  cardPayments?: boolean;
  template: ProductTemplate;
  quote: { initial: Answers; today: string; href: string };
  rates?: RateTable;
  captures: Capture[];
}) {
  return (
    <B2BLanding
      template={template}
      quote={quote}
      rates={rates}
      cardPayments={cardPayments}
    />
  );
}
