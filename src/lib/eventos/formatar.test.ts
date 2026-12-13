import { describe, expect, it } from "vitest";
import { periodoDoEvento } from "./formatar";

describe("periodoDoEvento", () => {
  it.each([
    [{ dataInicio: "2026-12-10", dataFim: null, horaInicio: null }, "10/12"],
    [{ dataInicio: "2026-12-10", dataFim: "2026-12-10", horaInicio: null }, "10/12"],
    [{ dataInicio: "2026-12-10", dataFim: "2026-12-12", horaInicio: null }, "10/12 a 12/12"],
    [{ dataInicio: "2026-12-10", dataFim: null, horaInicio: "19:30" }, "10/12, às 19:30"],
    [{ dataInicio: "2026-12-10", dataFim: null, horaInicio: "08:05:00" }, "10/12, às 08:05"],
  ])("%j vira %s", (periodo, esperado) => {
    expect(periodoDoEvento(periodo)).toBe(esperado);
  });
});
