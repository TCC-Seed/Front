import { describe, expect, it } from "vitest";
import { erroDaConfirmacao, erroDaNovaSenha, erroDoEmail } from "./validacao";

describe("erroDoEmail", () => {
  it.each(["", "   ", "ana", "ana@x", "ana@ies.b", "a b@ies.br"])("recusa %j", (email) => {
    expect(erroDoEmail(email)).toBe("Informe um e-mail válido.");
  });

  it.each(["ana@ies.br", "  ana@ies.br  ", "a.b+c@sub.ies.edu.br"])("aceita %j", (email) => {
    expect(erroDoEmail(email)).toBeUndefined();
  });

  it("aceita 254 caracteres e recusa 255", () => {
    const dominio = "@ies.br";
    expect(erroDoEmail("a".repeat(254 - dominio.length) + dominio)).toBeUndefined();
    expect(erroDoEmail("a".repeat(255 - dominio.length) + dominio)).toBe(
      "Informe um e-mail válido.",
    );
  });
});

describe("erroDaNovaSenha", () => {
  it.each([
    [0, "Use no mínimo 8 caracteres."],
    [7, "Use no mínimo 8 caracteres."],
    [8, undefined],
    [72, undefined],
    [73, "Use até 72 caracteres."],
  ])("com %i caracteres", (tamanho, esperado) => {
    expect(erroDaNovaSenha("x".repeat(tamanho))).toBe(esperado);
  });

  it("conta espaços, sem aparar", () => {
    expect(erroDaNovaSenha("        ")).toBeUndefined();
  });
});

describe("erroDaConfirmacao", () => {
  it("igual passa", () => {
    expect(erroDaConfirmacao("segredo12", "segredo12")).toBeUndefined();
  });

  it.each(["", "segredo1", "Segredo12"])("diferente (%j) não confere", (confirmacao) => {
    expect(erroDaConfirmacao("segredo12", confirmacao)).toBe("As senhas não conferem.");
  });
});
