import { describe, expect, it } from "vitest";
import { avisoDoUltimoFuncionario, nomeDaIesConfere } from "./exclusao";

describe("confirmação do nome da IES", () => {
  it("ignora espaços externos e diferenças entre maiúsculas e minúsculas", () => {
    expect(nomeDaIesConfere("  universidade de brasília ", "Universidade de Brasília")).toBe(true);
  });

  it.each(["", "   ", "UnB"])("não confirma quando o texto digitado é %j", (digitado) => {
    expect(nomeDaIesConfere(digitado, "Universidade de Brasília")).toBe(false);
  });
});

describe("aviso ao excluir a conta do último funcionário", () => {
  it("informa apenas a instituição quando não há estudantes", () => {
    expect(avisoDoUltimoFuncionario("IES", 0)).toBe(
      "Você é o único funcionário da IES. Excluir sua conta apaga também a instituição.",
    );
  });

  it("usa estudante no singular", () => {
    expect(avisoDoUltimoFuncionario("IES", 1)).toContain("1 estudante, com todos os registros");
  });

  it("usa estudantes no plural", () => {
    expect(avisoDoUltimoFuncionario("IES", 2)).toContain("2 estudantes, com todos os registros");
  });
});
