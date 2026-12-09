import { describe, expect, it } from "vitest";
import type { Publicacao } from "@/lib/api/publicacoes";
import {
  etiquetasDaPublicacao,
  filtrarPorSecao,
  ordenarPublicacoes,
  TAMANHO_MAXIMO_DO_TITULO,
  validarPublicacao,
} from "./publicacoes";

function publicacao(id: number, dataPublicacao: string, categorias: string[] = []): Publicacao {
  return { id, titulo: `P${id}`, descricao: "Texto", dataPublicacao, categorias };
}

describe("ordenarPublicacoes", () => {
  it("põe a data mais recente primeiro e, no mesmo dia, a de id maior", () => {
    const lista = [
      publicacao(1, "2026-12-01"),
      publicacao(3, "2026-12-09"),
      publicacao(2, "2026-12-09"),
      publicacao(4, "2026-11-30"),
    ];
    expect(ordenarPublicacoes(lista).map(({ id }) => id)).toEqual([3, 2, 1, 4]);
  });
});

describe("filtrarPorSecao", () => {
  const lista = [
    publicacao(1, "2026-12-01", ["Sono e descanso"]),
    publicacao(2, "2026-12-02", ["Hidratação", "Sono e descanso"]),
    publicacao(3, "2026-12-03", ["bem-estar"]),
  ];

  it("devolve todas sem seção escolhida, inclusive as de categoria antiga", () => {
    expect(filtrarPorSecao(lista, null)).toHaveLength(3);
  });

  it("devolve só as marcadas com a seção", () => {
    expect(filtrarPorSecao(lista, "Sono e descanso").map(({ id }) => id)).toEqual([1, 2]);
    expect(filtrarPorSecao(lista, "Hidratação").map(({ id }) => id)).toEqual([2]);
    expect(filtrarPorSecao(lista, "Alimentação")).toEqual([]);
  });
});

describe("etiquetasDaPublicacao", () => {
  it("segue a ordem das seções do Registro e deixa as outras no fim", () => {
    expect(etiquetasDaPublicacao(["bem-estar", "Sono e descanso", "Bem-estar geral"])).toEqual([
      "Bem-estar geral",
      "Sono e descanso",
      "bem-estar",
    ]);
  });
});

describe("validarPublicacao", () => {
  const valida = { titulo: "Dormir bem", descricao: "Dicas", secoes: ["Sono e descanso"] };

  it("aceita título de até 200 caracteres, descrição e uma seção", () => {
    expect(validarPublicacao(valida)).toEqual({});
    expect(validarPublicacao({ ...valida, titulo: "a".repeat(TAMANHO_MAXIMO_DO_TITULO) })).toEqual(
      {},
    );
  });

  it("aponta cada campo inválido", () => {
    expect(validarPublicacao({ titulo: "  ", descricao: " ", secoes: [] })).toEqual({
      titulo: "Informe o título.",
      descricao: "Escreva a descrição.",
      secoes: "Marque ao menos uma seção.",
    });
  });

  it("recusa título acima de 200 caracteres", () => {
    expect(validarPublicacao({ ...valida, titulo: "a".repeat(201) })).toEqual({
      titulo: "Use até 200 caracteres.",
    });
  });
});
