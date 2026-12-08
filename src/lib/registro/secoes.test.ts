import { describe, expect, it } from "vitest";
import { DESCRICOES, SECOES } from "./secoes";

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
    expect(SECOES[0]).toMatchObject({
      campo: "secaoBemEstar",
      rotulo: "Bem-estar geral",
      obrigatoria: true,
    });
    expect(SECOES[1]).toMatchObject({ campo: "secaoAutoconhecimento", rotulo: "Autoconhecimento" });
    expect(SECOES[3]).toMatchObject({ campo: "secaoExercicios", rotulo: "Atividade física" });
    expect(SECOES[6]).toMatchObject({ campo: "secaoMental", rotulo: "Saúde mental e emocional" });
    expect(SECOES[13]).toMatchObject({ campo: "secaoAcess", rotulo: "Acessibilidade e inclusão" });
    expect(SECOES[14]).toMatchObject({ campo: "secaoTrabalho", rotulo: "Bem-estar profissional" });
  });

  it("tem a descrição do documento da Gabriela em cada seção", () => {
    expect(SECOES.every(({ campo }) => DESCRICOES[campo].length > 0)).toBe(true);
    expect(DESCRICOES.secaoSono).toBe(
      "Avalia a duração, a qualidade e a regularidade do sono, assim como a sensação de descanso e recuperação.",
    );
  });

  it("não repete campo", () => {
    expect(new Set(SECOES.map(({ campo }) => campo)).size).toBe(15);
  });

  it("só o Bem-estar geral é obrigatório", () => {
    const obrigatorias = SECOES.filter((secao) => "obrigatoria" in secao && secao.obrigatoria);
    expect(obrigatorias.map(({ campo }) => campo)).toEqual(["secaoBemEstar"]);
  });
});
