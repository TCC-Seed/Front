import { describe, expect, it } from "vitest";
import { formatarDataLonga, formatarDiaEMes, hojeEmBrasilia } from "./brasilia";

describe("hojeEmBrasilia", () => {
  it.each([
    ["2026-12-07T15:00:00Z", "2026-12-07"],
    ["2026-12-08T02:30:00Z", "2026-12-07"],
    ["2026-12-08T02:59:59Z", "2026-12-07"],
    ["2026-12-08T03:00:00Z", "2026-12-08"],
  ])("em %s é %s em Brasília", (instante, dia) => {
    expect(hojeEmBrasilia(new Date(instante))).toBe(dia);
  });
});

describe("formatarDiaEMes", () => {
  it.each([
    ["2026-12-06", "06/12"],
    ["2027-01-31", "31/01"],
  ])("%s vira %s", (data, texto) => {
    expect(formatarDiaEMes(data)).toBe(texto);
  });
});

describe("formatarDataLonga", () => {
  it.each([
    ["2026-12-08", "Terça-feira, 08/12/2026"],
    ["2027-01-03", "Domingo, 03/01/2027"],
  ])("%s vira %s", (data, texto) => {
    expect(formatarDataLonga(data)).toBe(texto);
  });
});
