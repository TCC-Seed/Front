import { describe, expect, it } from "vitest";
import { validarEvento, type RascunhoDoEvento } from "./validacao";

const VALIDO: RascunhoDoEvento = {
  titulo: "Roda de conversa",
  dataInicio: "2026-12-10",
  dataFim: "",
  horaInicio: "",
  link: "",
  descricao: "",
  secoes: ["Sono e descanso"],
};

describe("validarEvento", () => {
  it("aceita o mínimo: título, data de início e uma seção", () => {
    expect(validarEvento(VALIDO)).toEqual({});
  });

  it("aceita fim no mesmo dia, título de 200 e link https", () => {
    expect(
      validarEvento({
        ...VALIDO,
        titulo: "a".repeat(200),
        dataFim: "2026-12-10",
        link: "https://unb.br/roda",
      }),
    ).toEqual({});
  });

  it("aponta cada campo obrigatório vazio", () => {
    expect(validarEvento({ ...VALIDO, titulo: "  ", dataInicio: "", secoes: [] })).toEqual({
      titulo: "Informe o título.",
      dataInicio: "Informe a data de início.",
      secoes: "Marque ao menos uma seção.",
    });
  });

  it("recusa título de 201, fim antes do início e link de outro esquema", () => {
    expect(
      validarEvento({
        ...VALIDO,
        titulo: "a".repeat(201),
        dataFim: "2026-12-09",
        link: "javascript:alert(1)",
      }),
    ).toEqual({
      titulo: "Use até 200 caracteres.",
      dataFim: "A data de fim não pode ser antes do início.",
      link: "O link precisa começar com http:// ou https://.",
    });
  });
});
