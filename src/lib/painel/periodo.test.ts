import { describe, expect, it } from "vitest";
import {
  agrupamentoDe,
  blocosDoPeriodo,
  diasDoPeriodo,
  OPCOES_DE_PERIODO,
  PERIODO_INICIAL,
  periodoDe,
  rotuloDoPeriodo,
} from "./periodo";

describe("opções de período", () => {
  it("são 1, 7 e 100 dias, abrindo em 1 dia", () => {
    expect(OPCOES_DE_PERIODO).toEqual([1, 7, 100]);
    expect(PERIODO_INICIAL).toBe(1);
  });

  it.each([
    [1, "1 dia"],
    [7, "7 dias"],
    [100, "100 dias"],
  ] as const)("o período de %i se chama %s", (dias, rotulo) => {
    expect(rotuloDoPeriodo(dias)).toBe(rotulo);
  });
});

describe("periodoDe", () => {
  it.each([
    [1, "2026-12-08"],
    [7, "2026-12-02"],
    [100, "2026-08-31"],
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

  it("tem 100 dias no período de 100", () => {
    expect(diasDoPeriodo(periodoDe(100, "2026-12-08"))).toHaveLength(100);
  });
});

describe("agrupamentoDe", () => {
  it.each([
    [1, "dia"],
    [7, "dia"],
    [100, "semana"],
  ] as const)("o período de %i dias é por %s", (dias, agrupamento) => {
    expect(agrupamentoDe(periodoDe(dias, "2026-12-08"))).toBe(agrupamento);
  });

  it("vira semana a partir de 15 dias", () => {
    expect(agrupamentoDe({ dataInicio: "2026-12-01", dataFim: "2026-12-14" })).toBe("dia");
    expect(agrupamentoDe({ dataInicio: "2026-12-01", dataFim: "2026-12-15" })).toBe("semana");
  });
});

describe("blocosDoPeriodo", () => {
  it("por dia, cada bloco é um dia", () => {
    expect(blocosDoPeriodo({ dataInicio: "2026-12-07", dataFim: "2026-12-08" }, "dia")).toEqual([
      ["2026-12-07"],
      ["2026-12-08"],
    ]);
  });

  it("por semana, a última semana termina hoje e a primeira fica com o resto", () => {
    const blocos = blocosDoPeriodo(periodoDe(100, "2026-12-08"), "semana");
    expect(blocos).toHaveLength(15);
    expect(blocos[0]).toEqual(["2026-08-31", "2026-09-01"]);
    expect(blocos.at(-1)).toEqual([
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
      "2026-12-08",
    ]);
    expect(blocos.flat()).toHaveLength(100);
  });
});
