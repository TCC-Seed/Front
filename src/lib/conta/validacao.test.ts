import { describe, expect, it } from "vitest";
import type { CamposDoEstudante, CamposDoFuncionario } from "./perfil";
import { validarEstudante, validarFuncionario, validarTrocaDeSenha } from "./validacao";

const HOJE = "2026-12-08";

const estudante: CamposDoEstudante = {
  nome: "Ana Silva",
  email: "ana@x.com",
  username: "ana",
  matricula: "2026001",
  nascimento: "2000-05-10",
  genero: "",
  paisOrigem: "Brasil",
};

const funcionario: CamposDoFuncionario = {
  nome: "Bia",
  email: "bia@ies.br",
  username: "bia",
  formacao: "Psicologia",
};

describe("validarEstudante", () => {
  it("dados completos não têm erro", () => {
    expect(validarEstudante(estudante, HOJE)).toEqual({});
  });

  it("obrigatórios vazios", () => {
    expect(
      validarEstudante(
        { ...estudante, nome: " ", email: "", username: "", matricula: "", paisOrigem: "" },
        HOJE,
      ),
    ).toEqual({
      nome: "Informe o nome.",
      email: "Informe um e-mail válido.",
      username: "Informe o usuário.",
      matricula: "Informe a matrícula.",
      paisOrigem: "Escolha o país de origem.",
    });
  });

  it("usuário com 50 caracteres passa e com 51 não", () => {
    expect(validarEstudante({ ...estudante, username: "a".repeat(50) }, HOJE)).toEqual({});
    expect(validarEstudante({ ...estudante, username: "a".repeat(51) }, HOJE)).toEqual({
      username: "Use até 50 caracteres.",
    });
  });

  it("usuário com espaço no meio", () => {
    expect(validarEstudante({ ...estudante, username: "ana silva" }, HOJE)).toEqual({
      username: "O usuário não pode ter espaços.",
    });
  });

  it("matrícula com 30 caracteres passa e com 31 não", () => {
    expect(validarEstudante({ ...estudante, matricula: "1".repeat(30) }, HOJE)).toEqual({});
    expect(validarEstudante({ ...estudante, matricula: "1".repeat(31) }, HOJE)).toEqual({
      matricula: "Use até 30 caracteres.",
    });
  });

  it("nome com 200 caracteres passa e com 201 não", () => {
    expect(validarEstudante({ ...estudante, nome: "a".repeat(200) }, HOJE)).toEqual({});
    expect(validarEstudante({ ...estudante, nome: "a".repeat(201) }, HOJE)).toEqual({
      nome: "Use até 200 caracteres.",
    });
  });

  it("18 anos hoje passa; 18 anos amanhã não", () => {
    expect(validarEstudante({ ...estudante, nascimento: "2008-12-08" }, HOJE)).toEqual({});
    expect(validarEstudante({ ...estudante, nascimento: "2008-12-09" }, HOJE)).toEqual({
      nascimento: "É preciso ter 18 anos ou mais para usar o Seed.",
    });
  });

  it("nascimento inválido", () => {
    expect(validarEstudante({ ...estudante, nascimento: "2000-02-30" }, HOJE)).toEqual({
      nascimento: "Informe a data de nascimento.",
    });
  });
});

describe("validarFuncionario", () => {
  it("dados completos não têm erro", () => {
    expect(validarFuncionario(funcionario)).toEqual({});
  });

  it("formação vazia e com 201 caracteres", () => {
    expect(validarFuncionario({ ...funcionario, formacao: "" })).toEqual({
      formacao: "Informe a formação.",
    });
    expect(validarFuncionario({ ...funcionario, formacao: "a".repeat(201) })).toEqual({
      formacao: "Use até 200 caracteres.",
    });
  });

  it("e-mail inválido", () => {
    expect(validarFuncionario({ ...funcionario, email: "bia@" })).toEqual({
      email: "Informe um e-mail válido.",
    });
  });
});

describe("validarTrocaDeSenha", () => {
  const valida = { senhaAtual: "atual", novaSenha: "12345678", confirmacao: "12345678" };

  it("senha nova com 8 caracteres e confirmação igual passa", () => {
    expect(validarTrocaDeSenha(valida)).toEqual({});
  });

  it("senha nova com 7 caracteres", () => {
    expect(
      validarTrocaDeSenha({ ...valida, novaSenha: "1234567", confirmacao: "1234567" }),
    ).toEqual({ novaSenha: "Use no mínimo 8 caracteres." });
  });

  it("confirmação diferente", () => {
    expect(validarTrocaDeSenha({ ...valida, confirmacao: "12345679" })).toEqual({
      confirmacao: "As senhas não conferem.",
    });
  });

  it("senha atual vazia", () => {
    expect(validarTrocaDeSenha({ ...valida, senhaAtual: "" })).toEqual({
      senhaAtual: "Informe a senha atual.",
    });
  });
});
