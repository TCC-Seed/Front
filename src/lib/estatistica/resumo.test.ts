import { describe, expect, it } from "vitest";
import { SECOES } from "@/lib/registro/secoes";
import type { NotasDoRegistro, RegistroDiario } from "@/lib/registro/tipos";
import { resumirSecao } from "./resumo";

const VAZIAS = Object.fromEntries(SECOES.map(({ campo }) => [campo, null])) as NotasDoRegistro;

function registro(data: string, notas: Partial<NotasDoRegistro>): RegistroDiario {
  return { id: Number(data.replaceAll("-", "")), dataPreenchimento: data, ...VAZIAS, ...notas };
}

const SETE_DIAS = { dataInicio: "2026-12-02", dataFim: "2026-12-08" };

describe("resumirSecao", () => {
  it("em 7 dias, um ponto por dia com a nota; dia sem registro e seção pulada viram buraco", () => {
    const resumo = resumirSecao(
      [
        registro("2026-12-02", { secaoSono: 2 }),
        registro("2026-12-04", { secaoSono: null, secaoBemEstar: 4 }),
        registro("2026-12-08", { secaoSono: 5 }),
      ],
      "secaoSono",
      SETE_DIAS,
    );
    expect(resumo.agrupamento).toBe("dia");
    expect(resumo.pontos.map(({ media }) => media)).toEqual([2, null, null, null, null, null, 5]);
    expect(resumo.pontos[0]).toMatchObject({ data: "2026-12-02", fim: "2026-12-02" });
  });

  it("conta os dias de cada nota e o total avaliado, sem os pulados", () => {
    const resumo = resumirSecao(
      [
        registro("2026-12-02", { secaoBemEstar: 4 }),
        registro("2026-12-03", { secaoBemEstar: 4 }),
        registro("2026-12-05", { secaoBemEstar: 1 }),
        registro("2026-12-06", { secaoBemEstar: null }),
      ],
      "secaoBemEstar",
      SETE_DIAS,
    );
    expect(resumo.contagem).toEqual({ 1: 1, 2: 0, 3: 0, 4: 2, 5: 0 });
    expect(resumo.avaliados).toBe(3);
  });

  it("sem nota da seção, nada é avaliado", () => {
    const resumo = resumirSecao([registro("2026-12-02", {})], "secaoLazer", SETE_DIAS);
    expect(resumo.avaliados).toBe(0);
    expect(resumo.pontos.every(({ media }) => media === null)).toBe(true);
  });

  it("em 30 dias, continua por dia", () => {
    const resumo = resumirSecao([], "secaoBemEstar", {
      dataInicio: "2026-11-09",
      dataFim: "2026-12-08",
    });
    expect(resumo.agrupamento).toBe("dia");
    expect(resumo.pontos).toHaveLength(30);
  });

  it("em 100 dias, um ponto por semana com a média, terminando hoje", () => {
    const resumo = resumirSecao(
      [registro("2026-12-07", { secaoBemEstar: 3 }), registro("2026-12-08", { secaoBemEstar: 4 })],
      "secaoBemEstar",
      { dataInicio: "2026-08-31", dataFim: "2026-12-08" },
    );
    expect(resumo.agrupamento).toBe("semana");
    expect(resumo.pontos.at(-1)).toMatchObject({
      data: "2026-12-02",
      fim: "2026-12-08",
      media: 3.5,
      registros: 2,
    });
  });

  it("ignora respostas sem nota, datas fora do intervalo e usa a última nota válida do dia", () => {
    const resumo = resumirSecao(
      [
        registro("2026-12-01", { secaoSono: 1 }),
        registro("2026-12-03", { secaoSono: 2 }),
        registro("2026-12-03", { secaoSono: 5 }),
        registro("2026-12-04", { secaoSono: undefined as never }),
        registro("2026-12-09", { secaoSono: 4 }),
      ],
      "secaoSono",
      SETE_DIAS,
    );

    expect(resumo.contagem).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 });
    expect(resumo.avaliados).toBe(1);
    expect(resumo.pontos[1]).toMatchObject({ media: 5, registros: 1 });
  });
});
