import { describe, expect, it } from "vitest";
import { SECOES } from "./secoes";
import type { Nota, Notas } from "./tipos";
import {
  MENSAGEM_NOTAS_FALTANDO,
  contarRespondidas,
  montarPedido,
  primeiraObrigatoriaSemNota,
} from "./validacao";

function notasAte(quantidade: number, nota: Nota = 3): Notas {
  return Object.fromEntries(SECOES.slice(0, quantidade).map(({ campo }) => [campo, nota]));
}

const COMPLETAS = notasAte(15);
const SO_O_BEM_ESTAR: Notas = { secaoBemEstar: 4 };

describe("contarRespondidas", () => {
  it.each([0, 1, 14, 15])("conta %i notas", (quantidade) => {
    expect(contarRespondidas(notasAte(quantidade))).toBe(quantidade);
  });

  it("seção pulada não conta", () => {
    expect(contarRespondidas({ secaoBemEstar: 5, secaoSono: null, secaoLazer: null })).toBe(1);
  });
});

describe("primeiraObrigatoriaSemNota", () => {
  it("sem nenhuma nota, aponta o Bem-estar geral", () => {
    expect(primeiraObrigatoriaSemNota({})).toBe("secaoBemEstar");
  });

  it("com as outras 14 e sem o Bem-estar geral, aponta o Bem-estar geral", () => {
    const { secaoBemEstar: _semBemEstar, ...outras } = COMPLETAS;
    expect(primeiraObrigatoriaSemNota(outras)).toBe("secaoBemEstar");
  });

  it("com o Bem-estar geral pulado, aponta o Bem-estar geral", () => {
    expect(primeiraObrigatoriaSemNota({ secaoBemEstar: null })).toBe("secaoBemEstar");
  });

  it("só com o Bem-estar geral, não aponta nenhuma", () => {
    expect(primeiraObrigatoriaSemNota(SO_O_BEM_ESTAR)).toBeNull();
  });

  it("com as 15, não aponta nenhuma", () => {
    expect(primeiraObrigatoriaSemNota(COMPLETAS)).toBeNull();
  });
});

describe("MENSAGEM_NOTAS_FALTANDO", () => {
  it("pede a nota do Bem-estar geral", () => {
    expect(MENSAGEM_NOTAS_FALTANDO).toBe("Dê uma nota para o Bem-estar geral.");
  });
});

describe("montarPedido", () => {
  it("leva as 15 notas", () => {
    const pedido = montarPedido(COMPLETAS, "");
    for (const { campo } of SECOES) expect(pedido[campo]).toBe(3);
  });

  it("leva null nas seções sem nota, puladas ou não tocadas", () => {
    const pedido = montarPedido({ ...SO_O_BEM_ESTAR, secaoSono: null }, "");
    expect(pedido.secaoBemEstar).toBe(4);
    for (const { campo } of SECOES.slice(1)) expect(pedido[campo]).toBeNull();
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
