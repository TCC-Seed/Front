import { describe, expect, it } from "vitest";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import {
  MENSAGEM_CHAVE_INCORRETA,
  MENSAGEM_DADO_REPETIDO,
  MENSAGEM_ERRO_INESPERADO,
  MENSAGEM_IES_INDISPONIVEL,
  MENSAGEM_SEM_CONEXAO,
  errosDaApiNosCampos,
  falhaDoEnvio,
} from "./erros";

const ESTUDANTE = { perfil: "estudante", modoDaIes: "nova" } as const;
const FUNCIONARIO_EM_IES_EXISTENTE = { perfil: "funcionario", modoDaIes: "existente" } as const;
const FUNCIONARIO_COM_IES_NOVA = { perfil: "funcionario", modoDaIes: "nova" } as const;

describe("falhaDoEnvio", () => {
  it("409 com campo leva a mensagem ao campo que repetiu (RF-17)", () => {
    const erro = new ErroApi(409, { username: "Este usuário já está em uso." });
    expect(falhaDoEnvio(erro, ESTUDANTE)).toEqual({
      erros: { usuario: "Este usuário já está em uso." },
      limpar: [],
      iesIndisponivel: false,
    });
  });

  it("409 com matrícula vai para a matrícula (RF-17)", () => {
    const erro = new ErroApi(409, { matricula: "Esta matrícula já está cadastrada." });
    expect(falhaDoEnvio(erro, ESTUDANTE).erros).toEqual({
      matricula: "Esta matrícula já está cadastrada.",
    });
  });

  it("409 sem campo vira a mensagem geral de dado repetido (RF-17)", () => {
    expect(falhaDoEnvio(new ErroApi(409), ESTUDANTE).erros).toEqual({
      geral: MENSAGEM_DADO_REPETIDO,
    });
  });

  it("400 com campo traduzido vai para o campo (RF-18)", () => {
    const erro = new ErroApi(400, { nome: "Preencha este campo." });
    expect(falhaDoEnvio(erro, ESTUDANTE).erros).toEqual({ nome: "Preencha este campo." });
  });

  it("400 de vinculoValido vai para o geral (RF-18)", () => {
    const erro = new ErroApi(400, { vinculoValido: "Informe a IES ou a IES nova." });
    expect(falhaDoEnvio(erro, FUNCIONARIO_EM_IES_EXISTENTE).erros).toEqual({
      geral: "Informe a IES ou a IES nova.",
    });
  });

  it("400 sem campo é inesperado (RF-21)", () => {
    expect(falhaDoEnvio(new ErroApi(400), ESTUDANTE).erros).toEqual({
      geral: MENSAGEM_ERRO_INESPERADO,
    });
  });

  it("404 marca a IES, pede para escolher de novo e recarregar a lista (RF-18)", () => {
    expect(falhaDoEnvio(new ErroApi(404), ESTUDANTE)).toEqual({
      erros: { ies: MENSAGEM_IES_INDISPONIVEL },
      limpar: ["ies"],
      iesIndisponivel: true,
    });
  });

  it("403 de funcionário em IES existente é a chave, e a chave é limpa (RF-18)", () => {
    expect(falhaDoEnvio(new ErroApi(403), FUNCIONARIO_EM_IES_EXISTENTE)).toEqual({
      erros: { chave: MENSAGEM_CHAVE_INCORRETA },
      limpar: ["chave"],
      iesIndisponivel: false,
    });
  });

  it("403 que não veio da regra da API (CORS, proxy) não culpa a chave nem a apaga (M1)", () => {
    const erro = new ErroApi(403, {}, false);
    expect(falhaDoEnvio(erro, FUNCIONARIO_EM_IES_EXISTENTE)).toEqual({
      erros: { geral: MENSAGEM_ERRO_INESPERADO },
      limpar: [],
      iesIndisponivel: false,
    });
  });

  it("403 que diz o campo leva a mensagem ao campo e limpa a chave (M1)", () => {
    const erro = new ErroApi(403, { chaveIes: "Chave de vínculo incorreta para esta IES." });
    expect(falhaDoEnvio(erro, FUNCIONARIO_EM_IES_EXISTENTE)).toEqual({
      erros: { chave: "Chave de vínculo incorreta para esta IES." },
      limpar: ["chave"],
      iesIndisponivel: false,
    });
  });

  it.each([
    ["estudante", ESTUDANTE],
    ["funcionário com IES nova", FUNCIONARIO_COM_IES_NOVA],
  ])("403 de %s não tem chave: é inesperado (RF-21)", (_, contexto) => {
    expect(falhaDoEnvio(new ErroApi(403), contexto)).toEqual({
      erros: { geral: MENSAGEM_ERRO_INESPERADO },
      limpar: [],
      iesIndisponivel: false,
    });
  });

  it("sem rede, a mensagem de sem conexão (RF-20)", () => {
    expect(falhaDoEnvio(new ErroDeRede(new TypeError("x")), ESTUDANTE).erros).toEqual({
      geral: MENSAGEM_SEM_CONEXAO,
    });
  });

  it.each([401, 500, 502, 503])("%i é inesperado (RF-21)", (status) => {
    expect(falhaDoEnvio(new ErroApi(status), ESTUDANTE).erros).toEqual({
      geral: MENSAGEM_ERRO_INESPERADO,
    });
  });

  it("erro que não é da API é inesperado (RF-21)", () => {
    expect(falhaDoEnvio(new SyntaxError("JSON"), ESTUDANTE).erros).toEqual({
      geral: MENSAGEM_ERRO_INESPERADO,
    });
  });
});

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
