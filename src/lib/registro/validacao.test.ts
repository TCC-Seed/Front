import { describe, expect, it } from "vitest";
import { SECOES } from "./secoes";
import type { CampoDaSecao, Nota, Notas } from "./tipos";
import {
  contarRespondidas,
  montarPedido,
  primeiraSecaoSemNota,
  temTodasAsNotas,
} from "./validacao";

function notasAte(quantidade: number, nota: Nota = 3): Notas {
  return Object.fromEntries(SECOES.slice(0, quantidade).map(({ campo }) => [campo, nota]));
}

function semACampo(campo: CampoDaSecao): Notas {
  const notas = notasAte(14);
  delete notas[campo];
  return notas;
}

const COMPLETAS = notasAte(14) as Record<CampoDaSecao, Nota>;

describe("contarRespondidas", () => {
  it.each([0, 1, 13, 14])("conta %i notas", (quantidade) => {
    expect(contarRespondidas(notasAte(quantidade))).toBe(quantidade);
  });
});

describe("primeiraSecaoSemNota", () => {
  it("aponta a que faltou, na ordem da tela", () => {
    expect(primeiraSecaoSemNota(semACampo("secaoAcademia"))).toBe("secaoAcademia");
  });

  it("sem nenhuma nota, aponta a primeira", () => {
    expect(primeiraSecaoSemNota({})).toBe("secaoAutoconhecimento");
  });

  it("com as 14, não aponta nenhuma", () => {
    expect(primeiraSecaoSemNota(COMPLETAS)).toBeNull();
  });
});

describe("temTodasAsNotas", () => {
  it.each([
    [0, false],
    [13, false],
    [14, true],
  ])("com %i notas é %s", (quantidade, esperado) => {
    expect(temTodasAsNotas(notasAte(quantidade))).toBe(esperado);
  });
});

describe("montarPedido", () => {
  it("leva as 14 notas", () => {
    const pedido = montarPedido(COMPLETAS, "");
    for (const { campo } of SECOES) expect(pedido[campo]).toBe(3);
  });

  it.each(["", "   ", "\n\t"])("anotação vazia (%j) vai sem a chave", (anotacao) => {
    expect(montarPedido(COMPLETAS, anotacao)).not.toHaveProperty("anotacao");
  });

  it("anotação com texto vai como foi escrita", () => {
    expect(montarPedido(COMPLETAS, " oi ")).toHaveProperty("anotacao", " oi ");
  });

  it("com data, leva a data de preenchimento", () => {
    expect(montarPedido(COMPLETAS, "", "2026-12-06")).toHaveProperty(
      "dataPreenchimento",
      "2026-12-06",
    );
  });

  it("sem data, não leva a chave", () => {
    expect(montarPedido(COMPLETAS, "")).not.toHaveProperty("dataPreenchimento");
  });
});
