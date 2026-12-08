import { describe, expect, it } from "vitest";
import { pontosIsolados, resumoDoGrafico, trechosDaLinha } from "./grafico";

function pontos(...medias: (number | null)[]) {
  return medias.map((media, indice) => ({
    data: `2026-12-0${indice + 1}`,
    media,
    registros: media === null ? 0 : 1,
  }));
}

describe("trechosDaLinha", () => {
  it("quebra a linha no dia sem registro", () => {
    expect(trechosDaLinha(pontos(3, 4, null, 2, 5, null, 1))).toEqual([[0, 1], [3, 4], [6]]);
  });

  it("não tem trecho sem pontos", () => {
    expect(trechosDaLinha(pontos(null, null))).toEqual([]);
  });
});

describe("pontosIsolados", () => {
  it("acha os dias com média e sem vizinho com média", () => {
    expect(pontosIsolados(pontos(3, null, 4, 2, null, 5))).toEqual([0, 5]);
  });
});

describe("resumoDoGrafico", () => {
  it("vai do primeiro ao último dia com média", () => {
    expect(resumoDoGrafico(pontos(null, 3.24, 4, 3.86, null))).toBe(
      "Média do bem-estar geral de 3,2 em 02/12 a 3,9 em 04/12",
    );
  });

  it("fala de um dia só quando há um ponto", () => {
    expect(resumoDoGrafico(pontos(null, 4))).toBe("Média do bem-estar geral de 4,0 em 02/12");
  });

  it("avisa quando não há ponto", () => {
    expect(resumoDoGrafico(pontos(null))).toBe("Sem média do bem-estar geral no período");
  });
});
