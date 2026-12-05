import { describe, expect, it } from "vitest";
import { errosDaApiNosCampos } from "./erros";

describe("errosDaApiNosCampos", () => {
  it("leva a chave conhecida ao campo e a desconhecida ao geral", () => {
    expect(errosDaApiNosCampos({ username: "x", foo: "y" })).toEqual({ usuario: "x", geral: "y" });
  });

  it.each([
    ["email", "email"],
    ["senha", "senha"],
    ["nome", "nome"],
    ["matricula", "matricula"],
    ["nascimento", "nascimento"],
    ["paisOrigem", "pais"],
    ["iesId", "ies"],
    ["chaveIes", "chave"],
    ["formacao", "formacao"],
    ["novaIes.nome", "nomeDaIes"],
    ["novaIes.regiaoAdministrativa", "regiaoDaIes"],
    ["versaoAvisoPrivacidade", "aceite"],
  ])("%s vai para %s", (chave, campo) => {
    expect(errosDaApiNosCampos({ [chave]: "erro" })).toEqual({ [campo]: "erro" });
  });

  it("com duas chaves desconhecidas, o geral fica com a primeira", () => {
    expect(errosDaApiNosCampos({ foo: "um", bar: "dois" })).toEqual({ geral: "um" });
  });

  it("sem erros, nada", () => {
    expect(errosDaApiNosCampos({})).toEqual({});
  });
});
