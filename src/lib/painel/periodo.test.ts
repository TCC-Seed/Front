import { describe, expect, it } from "vitest";
import { diasDoPeriodo, periodoDe } from "./periodo";

describe("periodoDe", () => {
  it.each([
    [7, "2026-12-02"],
    [30, "2026-11-09"],
    [90, "2026-09-10"],
  ] as const)("conta %i dias terminando hoje", (dias, inicio) => {
    expect(periodoDe(dias, "2026-12-08")).toEqual({ dataInicio: inicio, dataFim: "2026-12-08" });
  });

  it("atravessa a virada do ano", () => {
    expect(periodoDe(7, "2027-01-03")).toEqual({
      dataInicio: "2026-12-28",
      dataFim: "2027-01-03",
    });
  });
});

describe("diasDoPeriodo", () => {
  it("lista cada dia, do início ao fim", () => {
    expect(diasDoPeriodo({ dataInicio: "2026-02-27", dataFim: "2026-03-02" })).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
    ]);
  });

  it("tem 90 dias no período de 90", () => {
    expect(diasDoPeriodo(periodoDe(90, "2026-12-08"))).toHaveLength(90);
  });
});
