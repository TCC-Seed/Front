import { describe, expect, it } from "vitest";
import { temErros, validarFormulario } from "./validacao";

describe("validarFormulario", () => {
  it("pede título e ao menos uma pergunta", () => {
    const erros = validarFormulario({ titulo: "  ", perguntas: [] });
    expect(erros).toEqual({
      titulo: "Informe o título.",
      perguntas: "Adicione ao menos uma pergunta.",
    });
    expect(temErros(erros)).toBe(true);
  });

  it("limita o título a 100 caracteres", () => {
    expect(validarFormulario({ titulo: "a".repeat(100), perguntas: ["P"] })).toEqual({});
    expect(validarFormulario({ titulo: "a".repeat(101), perguntas: ["P"] }).titulo).toBe(
      "Use até 100 caracteres.",
    );
  });

  it("aponta a pergunta vazia e a repetida sem diferença de caixa e espaços", () => {
    const erros = validarFormulario({
      titulo: "T",
      perguntas: ["Como foi?", "", "  como FOI?  "],
    });
    expect(erros.porPergunta).toEqual({
      1: "Escreva a pergunta ou remova.",
      2: "Essa pergunta já está no formulário.",
    });
    expect(temErros(erros)).toBe(true);
    expect(temErros(validarFormulario({ titulo: "T", perguntas: ["A", "B"] }))).toBe(false);
  });
});
