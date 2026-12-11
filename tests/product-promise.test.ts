import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import {
  bicycleCare,
  djEvent,
  maritimeCover,
  calculatePrice,
  describeTemplate,
  starterTemplates,
} from "@quilla/domain";
import {
  productPromise,
  siteHeadline,
} from "../apps/web/src/content/product";
import { landingExamples } from "../apps/web/src/content/examples";

it("describes the DJ service consistently in the landing and README", () => {
  const readme = readFileSync("README.md", "utf8");
  expect(readme).toContain("DJ para bodas, fiestas privadas y eventos de empresa");
  expect(readme).toContain(productPromise);
  expect(siteHeadline).toContain("evento");
});

it("explains the DJ request and labels its example prices", () => {
  const readme = readFileSync("README.md", "utf8");
  expect(readme).toContain("horas de sesión");
  expect(readme).toContain("no confirma disponibilidad ni reserva la fecha");
  expect(readme).toContain("350 €");
});

it("starts the catalogue with the DJ event service and calculates its example tariff", () => {
  expect(starterTemplates[0]?.id).toBe("dj-event");
  expect(djEvent.term).toEqual({
    kind: "fixed_days",
    startField: "eventDate",
    days: 1,
  });
  expect(calculatePrice(djEvent, djEvent.scenarios[0]!.input).amountMinor).toBe(
    35000,
  );
});

it("calculates maintenance without purchase value or frame number", () => {
  expect(bicycleCare.fields.some((field) => field.id === "purchaseValue")).toBe(
    false,
  );
  expect(
    bicycleCare.fields.find((field) => field.id === "serial")?.required,
  ).toBe(false);
  const { serial: _serial, ...answers } = bicycleCare.scenarios[0]!.input;
  expect(calculatePrice(bicycleCare, answers).amountMinor).toBe(13900);
});

it("validates the supplied examples after their scenario dates have passed", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-02-01"));
  try {
    const { validateTemplate } = await import("@quilla/domain");
    expect(validateTemplate(bicycleCare).id).toBe("bicycle");
    expect(validateTemplate(maritimeCover).id).toBe("maritime");
  } finally {
    vi.useRealTimers();
  }
});

it("adds calendar days across the Madrid autumn clock change", () => {
  expect(landingExamples(new Date("2026-10-24T22:30:00Z"))[0]?.days).toBe(5);
});
