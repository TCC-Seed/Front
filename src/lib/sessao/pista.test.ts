import { describe, expect, it } from "vitest";
import { CHAVE_DA_PISTA, apagarPista, gravarPista, lerPista } from "./pista";

describe("pista da sessão", () => {
  it("usa a chave combinada", () => {
    expect(CHAVE_DA_PISTA).toBe("seed:sessao");
  });

  it("grava só o tipo e o username", () => {
    const usuario = {
      id: 7,
      email: "ana@ies.br",
      username: "ana",
      tipo: "ESTUDANTE" as const,
      senha: "nunca",
      token: "nunca",
    };
    gravarPista(usuario);
    expect(JSON.parse(localStorage.getItem(CHAVE_DA_PISTA) ?? "")).toEqual({
      tipo: "ESTUDANTE",
      username: "ana",
    });
    expect(localStorage.length).toBe(1);
  });

  it("lê a pista gravada", () => {
    gravarPista({ tipo: "FUNCIONARIO", username: "rui" });
    expect(lerPista()).toEqual({ tipo: "FUNCIONARIO", username: "rui" });
  });

  it("sem pista devolve null", () => {
    expect(lerPista()).toBeNull();
  });

  it.each([
    "{x",
    "null",
    "42",
    '"ESTUDANTE"',
    "[]",
    '{"tipo":"ADMIN","username":"x"}',
    '{"tipo":"ESTUDANTE"}',
    '{"tipo":"ESTUDANTE","username":""}',
    '{"tipo":"ESTUDANTE","username":5}',
  ])("pista inválida %s é tratada como sem pista", (valor) => {
    localStorage.setItem(CHAVE_DA_PISTA, valor);
    expect(lerPista()).toBeNull();
  });

  it("lê só o tipo e o username de uma pista com campos a mais", () => {
    localStorage.setItem(
      CHAVE_DA_PISTA,
      JSON.stringify({ tipo: "ESTUDANTE", username: "ana", email: "x@y.z" }),
    );
    expect(lerPista()).toEqual({ tipo: "ESTUDANTE", username: "ana" });
  });

  it("apaga a pista", () => {
    gravarPista({ tipo: "ESTUDANTE", username: "ana" });
    apagarPista();
    expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull();
  });

  it("não quebra se o armazenamento recusar", () => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("cheio", "QuotaExceededError");
    };
    try {
      expect(() => gravarPista({ tipo: "ESTUDANTE", username: "ana" })).not.toThrow();
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});
