import { describe, expect, it } from "vitest";
import { SECOES } from "./secoes";

describe("SECOES", () => {
  it("segue a ordem e os nomes do documento da Gabriela", () => {
    expect(SECOES.map(({ rotulo }) => rotulo)).toEqual([
      "Bem-estar geral",
      "Autoconhecimento",
      "Hidratação",
      "Atividade física",
      "Alimentação",
      "Bem-estar acadêmico",
      "Saúde mental e emocional",
      "Relações sociais",
      "Sono e descanso",
      "Lazer e recreação",
      "Cultura e expressão",
      "Bem-estar financeiro",
      "Relacionamento amoroso",
      "Acessibilidade e inclusão",
      "Bem-estar profissional",
    ]);
  });

  it("liga cada rótulo ao campo da API", () => {
    expect(SECOES[0]).toEqual({
      campo: "secaoBemEstar",
      rotulo: "Bem-estar geral",
      obrigatoria: true,
    });
    expect(SECOES[1]).toEqual({ campo: "secaoAutoconhecimento", rotulo: "Autoconhecimento" });
    expect(SECOES[3]).toEqual({ campo: "secaoExercicios", rotulo: "Atividade física" });
    expect(SECOES[6]).toEqual({ campo: "secaoMental", rotulo: "Saúde mental e emocional" });
    expect(SECOES[13]).toEqual({ campo: "secaoAcess", rotulo: "Acessibilidade e inclusão" });
    expect(SECOES[14]).toEqual({ campo: "secaoTrabalho", rotulo: "Bem-estar profissional" });
  });

  it("não repete campo", () => {
    expect(new Set(SECOES.map(({ campo }) => campo)).size).toBe(15);
  });

  it("só o Bem-estar geral é obrigatório", () => {
    const obrigatorias = SECOES.filter((secao) => "obrigatoria" in secao && secao.obrigatoria);
    expect(obrigatorias.map(({ campo }) => campo)).toEqual(["secaoBemEstar"]);
  });
});
