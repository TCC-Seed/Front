import { describe, expect, it } from "vitest";
import { SECOES } from "@/lib/registro/secoes";
import type { NotasDoRegistro, Pendente, RegistroDiario } from "@/lib/registro/tipos";
import { itensDoHistorico, resumoDoItem } from "./itens";

const VAZIAS = Object.fromEntries(SECOES.map(({ campo }) => [campo, null])) as NotasDoRegistro;

function registro(
  id: number,
  data: string,
  notas: Partial<NotasDoRegistro> = {},
  anotacao?: string,
): RegistroDiario {
  return { id, dataPreenchimento: data, ...VAZIAS, ...notas, anotacao };
}

describe("resumoDoItem", () => {
  it("tem o Bem-estar geral, as seções avaliadas e a anotação", () => {
    expect(
      resumoDoItem({ ...VAZIAS, secaoBemEstar: 4, secaoSono: 2, secaoLazer: 5 }, "Dormi mal"),
    ).toEqual({ geral: 4, avaliadas: 3, comAnotacao: true });
  });

  it("sem Bem-estar geral e anotação em branco", () => {
    expect(resumoDoItem({ ...VAZIAS, secaoSono: 2 }, "   ")).toEqual({
      geral: null,
      avaliadas: 1,
      comAnotacao: false,
    });
  });
});

describe("itensDoHistorico", () => {
  const pendente: Pendente = { data: "2026-12-08", notas: { secaoBemEstar: 5 }, anotacao: "" };

  it("põe os pendentes no topo e esconde o registro enviado do mesmo dia", () => {
    const itens = itensDoHistorico(
      [registro(2, "2026-12-08", { secaoBemEstar: 3 }), registro(1, "2026-12-07")],
      [pendente],
    );
    expect(itens.map(({ chave, pendente: ehPendente }) => [chave, ehPendente])).toEqual([
      ["pendente-2026-12-08", true],
      ["registro-1", false],
    ]);
    expect(itens[0]).toMatchObject({ data: "2026-12-08", geral: 5, avaliadas: 1 });
  });

  it("sem pendentes, mantém a ordem da API", () => {
    const itens = itensDoHistorico(
      [registro(2, "2026-12-08"), registro(1, "2026-12-07", {}, "oi")],
      [],
    );
    expect(itens.map(({ chave }) => chave)).toEqual(["registro-2", "registro-1"]);
    expect(itens[1]).toMatchObject({ id: 1, comAnotacao: true });
  });
});
