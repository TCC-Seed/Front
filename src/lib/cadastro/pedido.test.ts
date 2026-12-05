import { describe, expect, it } from "vitest";
import type { DadosDoCadastro } from "./dados";
import { pedidoDoEstudante, pedidoDoFuncionario } from "./pedido";

const VERSAO = "2026-12-05";

const dados: DadosDoCadastro = {
  nome: "  Ana Souza ",
  email: " Ana@IES.br ",
  usuario: " ana ",
  senha: " minha senha ",
  confirmacao: " minha senha ",
  aceite: true,
  matricula: " 200012345 ",
  nascimento: "2000-01-01",
  pais: "Brasil",
  ies: "7",
  formacao: " Psicologia ",
  modoDaIes: "nova",
  nomeDaIes: " Universidade de Brasília ",
  regiaoDaIes: "  ",
  chave: "  abc123  ",
};

describe("pedidoDoEstudante", () => {
  it("apara os textos, põe o e-mail em minúsculas e mantém a senha como foi digitada", () => {
    expect(pedidoDoEstudante(dados, VERSAO)).toEqual({
      nome: "Ana Souza",
      email: "ana@ies.br",
      username: "ana",
      senha: " minha senha ",
      matricula: "200012345",
      nascimento: "2000-01-01",
      paisOrigem: "Brasil",
      iesId: 7,
      versaoAvisoPrivacidade: VERSAO,
    });
  });
});

describe("pedidoDoFuncionario", () => {
  it("IES nova sem região manda só o nome, sem iesId nem chave", () => {
    expect(pedidoDoFuncionario(dados, VERSAO)).toEqual({
      nome: "Ana Souza",
      email: "ana@ies.br",
      username: "ana",
      senha: " minha senha ",
      formacao: "Psicologia",
      novaIes: { nome: "Universidade de Brasília" },
      versaoAvisoPrivacidade: VERSAO,
    });
  });

  it("IES nova com região manda a região aparada", () => {
    const pedido = pedidoDoFuncionario({ ...dados, regiaoDaIes: " Asa Norte " }, VERSAO);
    expect(pedido).toMatchObject({
      novaIes: { nome: "Universidade de Brasília", regiaoAdministrativa: "Asa Norte" },
    });
  });

  it("IES existente manda iesId e a chave aparada, sem novaIes", () => {
    const pedido = pedidoDoFuncionario({ ...dados, modoDaIes: "existente" }, VERSAO);
    expect(pedido).toEqual({
      nome: "Ana Souza",
      email: "ana@ies.br",
      username: "ana",
      senha: " minha senha ",
      formacao: "Psicologia",
      iesId: 7,
      chaveIes: "abc123",
      versaoAvisoPrivacidade: VERSAO,
    });
  });
});
