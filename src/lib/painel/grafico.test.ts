import { describe, expect, it } from "vitest";
import {
  intervaloDoPonto,
  nomeDoGrafico,
  pontosIsolados,
  resumoDoGrafico,
  trechosDaLinha,
} from "./grafico";

function pontos(...medias: (number | null)[]) {
  return medias.map((media, indice) => ({
    data: `2026-12-0${indice + 1}`,
    fim: `2026-12-0${indice + 1}`,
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

describe("intervaloDoPonto", () => {
  it("é o dia, quando o ponto é um dia", () => {
    expect(
      intervaloDoPonto({ data: "2026-12-08", fim: "2026-12-08", media: 3, registros: 1 }),
    ).toBe("08/12");
  });

  it("vai do primeiro ao último dia, quando o ponto é uma semana", () => {
    expect(
      intervaloDoPonto({ data: "2026-11-25", fim: "2026-12-01", media: 3, registros: 1 }),
    ).toBe("25/11 a 01/12");
  });
});

describe("resumoDoGrafico", () => {
  it("fala da semana quando os pontos são semanas", () => {
    expect(
      resumoDoGrafico([
        { data: "2026-11-18", fim: "2026-11-24", media: 2, registros: 3 },
        { data: "2026-11-25", fim: "2026-12-01", media: 4, registros: 2 },
      ]),
    ).toBe(
      "Média do bem-estar geral de 2,0 na semana de 18/11 a 24/11 a 4,0 na semana de 25/11 a 01/12",
    );
  });

  it("vai do primeiro ao último dia com média", () => {
    expect(resumoDoGrafico(pontos(null, 3.24, 4, 3.86, null))).toBe(
      "Média do bem-estar geral de 3,2 em 02/12 a 3,9 em 04/12",
    );
  });

  it("fala de um dia só quando há um ponto", () => {
    expect(resumoDoGrafico(pontos(null, 4))).toBe("Média do bem-estar geral de 4,0 em 02/12");
  });

  it("fala da seção escolhida", () => {
    expect(resumoDoGrafico(pontos(4, 2), "de hidratação")).toBe(
      "Média de hidratação de 4,0 em 01/12 a 2,0 em 02/12",
    );
  });

  it("avisa quando não há ponto", () => {
    expect(resumoDoGrafico(pontos(null))).toBe("Sem média do bem-estar geral no período");
  });
});

describe("nomeDoGrafico", () => {
  it("o bem-estar geral leva do", () => {
    expect(nomeDoGrafico("Bem-estar geral")).toEqual({
      titulo: "Bem-estar geral",
      complemento: "do bem-estar geral",
    });
  });

  it("as outras seções levam de, em minúsculas", () => {
    expect(nomeDoGrafico("Sono e descanso")).toEqual({
      titulo: "Sono e descanso",
      complemento: "de sono e descanso",
    });
  });
});
