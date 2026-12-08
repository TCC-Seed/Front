import { describe, expect, it } from "vitest";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao, Nota } from "@/lib/registro/tipos";
import {
  anotacoesDoPeriodo,
  codigoCurto,
  formatarMedia,
  nomeDaMedia,
  resumirPainel,
  type RespostaDoPainel,
} from "./resumo";

const PERIODO = { dataInicio: "2026-12-06", dataFim: "2026-12-08" };
const TOKEN_A = "a1b2c3d4-0000-4000-8000-000000000001";
const TOKEN_B = "b1b2c3d4-0000-4000-8000-000000000002";
const TOKEN_C = "c1b2c3d4-0000-4000-8000-000000000003";

let proximoId = 1;

function resposta(
  token: string,
  dataPreenchimento: string,
  notas: Partial<Record<CampoDaSecao, Nota | null>> = {},
): RespostaDoPainel {
  const vazias = Object.fromEntries(SECOES.map(({ campo }) => [campo, null])) as Record<
    CampoDaSecao,
    Nota | null
  >;
  return { ...vazias, ...notas, id: proximoId++, token, dataPreenchimento };
}

function secao(resumo: ReturnType<typeof resumirPainel>, campo: CampoDaSecao) {
  return resumo.porSecao.find((item) => item.campo === campo);
}

describe("resumirPainel", () => {
  it("conta registros e estudantes diferentes", () => {
    const resumo = resumirPainel(
      [
        resposta(TOKEN_A, "2026-12-06"),
        resposta(TOKEN_A, "2026-12-07"),
        resposta(TOKEN_B, "2026-12-07"),
        resposta(TOKEN_C, "2026-12-08"),
        resposta(TOKEN_C, "2026-12-07"),
      ],
      PERIODO,
    );
    expect(resumo.registros).toBe(5);
    expect(resumo.estudantes).toBe(3);
    expect(resumo.suficiente).toBe(true);
  });

  it.each([
    [0, false],
    [1, false],
    [2, false],
    [3, true],
  ])("com %i estudantes, suficiente é %s", (quantos, esperado) => {
    const tokens = [TOKEN_A, TOKEN_B, TOKEN_C].slice(0, quantos);
    const resumo = resumirPainel(
      tokens.map((token) => resposta(token, "2026-12-08")),
      PERIODO,
    );
    expect(resumo.suficiente).toBe(esperado);
  });

  it("calcula a média e o número de registros com nota de cada seção", () => {
    const resumo = resumirPainel(
      [
        resposta(TOKEN_A, "2026-12-06", { secaoBemEstar: 3, secaoSono: 4 }),
        resposta(TOKEN_B, "2026-12-07", { secaoBemEstar: 4, secaoSono: null }),
        resposta(TOKEN_C, "2026-12-08", { secaoBemEstar: 5, secaoSono: 2 }),
      ],
      PERIODO,
    );
    expect(secao(resumo, "secaoBemEstar")).toMatchObject({ media: 4, comNota: 3 });
    expect(secao(resumo, "secaoSono")).toMatchObject({ media: 3, comNota: 2 });
    expect(secao(resumo, "secaoLazer")).toMatchObject({ media: null, comNota: 0 });
  });

  it("segue a ordem do registro, com o Bem-estar geral primeiro", () => {
    const resumo = resumirPainel([], PERIODO);
    expect(resumo.porSecao.map(({ campo }) => campo)).toEqual(SECOES.map(({ campo }) => campo));
    expect(resumo.porSecao[0]).toMatchObject({ campo: "secaoBemEstar", rotulo: "Bem-estar geral" });
  });

  it("calcula a média diária do Bem-estar geral, sem inventar dia vazio", () => {
    const resumo = resumirPainel(
      [
        resposta(TOKEN_A, "2026-12-06", { secaoBemEstar: 2 }),
        resposta(TOKEN_B, "2026-12-06", { secaoBemEstar: 5 }),
        resposta(TOKEN_C, "2026-12-08", { secaoBemEstar: 4 }),
        resposta(TOKEN_A, "2026-12-08", { secaoBemEstar: null }),
      ],
      PERIODO,
    );
    expect(resumo.evolucao).toEqual([
      { data: "2026-12-06", media: 3.5, registros: 2 },
      { data: "2026-12-07", media: null, registros: 0 },
      { data: "2026-12-08", media: 4, registros: 1 },
    ]);
  });

  it("ignora resposta fora do período na evolução", () => {
    const resumo = resumirPainel([resposta(TOKEN_A, "2026-12-01", { secaoBemEstar: 5 })], PERIODO);
    expect(resumo.evolucao.every(({ media }) => media === null)).toBe(true);
  });
});

describe("formatarMedia e nomeDaMedia", () => {
  it.each([
    [4, "4,0", "Bom"],
    [3.75, "3,8", "Bom"],
    [2.5, "2,5", "Regular"],
    [1, "1,0", "Muito ruim"],
    [1.49, "1,5", "Ruim"],
    [5, "5,0", "Muito bom"],
  ])("%f vira %s · %s", (media, texto, nome) => {
    expect(formatarMedia(media)).toBe(texto);
    expect(nomeDaMedia(media)).toBe(nome);
  });
});

describe("codigoCurto", () => {
  it("usa os 6 primeiros caracteres do token, sem hífen e em maiúsculas", () => {
    expect(codigoCurto("a1b2c-3d4-0000")).toBe("A1B2C3");
  });

  it("é o mesmo para o mesmo token", () => {
    expect(codigoCurto(TOKEN_A)).toBe(codigoCurto(TOKEN_A));
  });
});

describe("anotacoesDoPeriodo", () => {
  it("deixa de fora as vazias e mantém a ordem da API", () => {
    const anotacoes = anotacoesDoPeriodo([
      { id: 4, token: TOKEN_A, dataPreenchimento: "2026-12-08", anotacao: "dormi pouco" },
      { id: 3, token: TOKEN_B, dataPreenchimento: "2026-12-07", anotacao: null },
      { id: 2, token: TOKEN_B, dataPreenchimento: "2026-12-07", anotacao: "" },
      { id: 1, token: TOKEN_C, dataPreenchimento: "2026-12-06", anotacao: "   " },
      { id: 0, token: TOKEN_C, dataPreenchimento: "2026-12-06", anotacao: " prova amanhã " },
    ]);
    expect(anotacoes).toEqual([
      { id: 4, data: "2026-12-08", codigo: "A1B2C3", texto: "dormi pouco" },
      { id: 0, data: "2026-12-06", codigo: "C1B2C3", texto: "prova amanhã" },
    ]);
  });
});
