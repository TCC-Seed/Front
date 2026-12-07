import { describe, expect, it } from "vitest";
import type { DadosDoCadastro } from "./dados";
import {
  camposDoFormulario,
  nascimentoMaisRecente,
  hojeEmBrasilia,
  validarCampo,
  validarTudo,
} from "./validacao";

const HOJE = "2026-12-05";

const validos: DadosDoCadastro = {
  nome: "Ana Souza",
  email: "ana@ies.br",
  usuario: "ana",
  senha: "12345678",
  confirmacao: "12345678",
  aceite: true,
  matricula: "200012345",
  nascimento: "2000-01-01",
  pais: "Brasil",
  ies: "1",
  formacao: "Psicologia",
  modoDaIes: "nova",
  nomeDaIes: "Universidade de Brasília",
  regiaoDaIes: "",
  chave: "",
};

function com(alteracoes: Partial<DadosDoCadastro>): DadosDoCadastro {
  return { ...validos, ...alteracoes };
}

describe("validarCampo", () => {
  it.each([
    ["ana silva", "O usuário não pode ter espaços."],
    ["ana", undefined],
    ["", "Informe o usuário."],
    ["a".repeat(50), undefined],
    ["a".repeat(51), "Use até 50 caracteres."],
  ])("usuário %j", (usuario, esperado) => {
    expect(validarCampo("usuario", com({ usuario }), HOJE)).toBe(esperado);
  });

  it.each([
    ["a@b", "Informe um e-mail válido."],
    ["", "Informe um e-mail válido."],
    ["ana@ies.br", undefined],
    [" ana@ies.br ", undefined],
    [`${"a".repeat(245)}@ies.com.br`, "Informe um e-mail válido."],
  ])("e-mail %j", (email, esperado) => {
    expect(validarCampo("email", com({ email }), HOJE)).toBe(esperado);
  });

  it.each([
    ["", "Informe o nome."],
    ["   ", "Informe o nome."],
    ["a".repeat(200), undefined],
    ["a".repeat(201), "Use até 200 caracteres."],
  ])("nome %j", (nome, esperado) => {
    expect(validarCampo("nome", com({ nome }), HOJE)).toBe(esperado);
  });

  it.each([
    ["1234567", "Use no mínimo 8 caracteres."],
    ["12345678", undefined],
  ])("senha %j", (senha, esperado) => {
    expect(validarCampo("senha", com({ senha }), HOJE)).toBe(esperado);
  });

  it("confirmação diferente da senha", () => {
    expect(validarCampo("confirmacao", com({ confirmacao: "12345679" }), HOJE)).toBe(
      "As senhas não conferem.",
    );
  });

  it("confirmação igual à senha", () => {
    expect(validarCampo("confirmacao", validos, HOJE)).toBeUndefined();
  });

  it("aceite desmarcado", () => {
    expect(validarCampo("aceite", com({ aceite: false }), HOJE)).toBe(
      "Para criar a conta, aceite o aviso de privacidade.",
    );
  });

  it.each([
    ["2008-12-05", undefined],
    ["2008-12-06", "É preciso ter 18 anos ou mais para usar o Seed."],
    ["2027-01-01", "É preciso ter 18 anos ou mais para usar o Seed."],
    ["", "Informe a data de nascimento."],
    ["2008-13-40", "Informe a data de nascimento."],
  ])("nascimento %j com hoje em 2026-12-05", (nascimento, esperado) => {
    expect(validarCampo("nascimento", com({ nascimento }), HOJE)).toBe(esperado);
  });

  it.each([
    ["2026-02-28", "É preciso ter 18 anos ou mais para usar o Seed."],
    ["2026-03-01", undefined],
  ])("nascido em 29/02/2008, hoje %s", (hoje, esperado) => {
    expect(validarCampo("nascimento", com({ nascimento: "2008-02-29" }), hoje)).toBe(esperado);
  });

  it.each([
    ["matricula", { matricula: "" }, "Informe a matrícula."],
    ["matricula", { matricula: "1".repeat(31) }, "Use até 30 caracteres."],
    ["pais", { pais: "" }, "Escolha o país de origem."],
    ["ies", { ies: "" }, "Escolha a IES."],
    ["formacao", { formacao: "" }, "Informe a formação."],
    ["formacao", { formacao: "a".repeat(201) }, "Use até 200 caracteres."],
    ["nomeDaIes", { nomeDaIes: " " }, "Informe o nome da IES."],
    ["nomeDaIes", { nomeDaIes: "a".repeat(201) }, "Use até 200 caracteres."],
    ["regiaoDaIes", { regiaoDaIes: "" }, undefined],
    ["regiaoDaIes", { regiaoDaIes: "a".repeat(101) }, "Use até 100 caracteres."],
    ["chave", { chave: "" }, "Informe a chave de vínculo."],
    ["chave", { chave: "a".repeat(129) }, "Use até 128 caracteres."],
    ["chave", { chave: "a".repeat(128) }, undefined],
  ] as const)("%s com %j", (campo, alteracoes, esperado) => {
    expect(validarCampo(campo, com(alteracoes), HOJE)).toBe(esperado);
  });
});

describe("validarTudo", () => {
  it("estudante válido não tem erro", () => {
    expect(validarTudo("estudante", validos, HOJE)).toEqual({});
  });

  it("devolve os erros na ordem do formulário", () => {
    const erros = validarTudo("estudante", com({ senha: "1", email: "x", aceite: false }), HOJE);
    expect(Object.keys(erros)).toEqual(["email", "senha", "confirmacao", "aceite"]);
  });

  it("funcionário com IES nova ignora a IES existente e a chave", () => {
    expect(validarTudo("funcionario", com({ ies: "", chave: "" }), HOJE)).toEqual({});
  });

  it("funcionário com IES existente exige IES e chave, não o nome da IES nova", () => {
    const dados = com({ modoDaIes: "existente", ies: "", chave: "", nomeDaIes: "" });
    expect(validarTudo("funcionario", dados, HOJE)).toEqual({
      ies: "Escolha a IES.",
      chave: "Informe a chave de vínculo.",
    });
  });

  it("funcionário não precisa de matrícula nem de nascimento", () => {
    const dados = com({ matricula: "", nascimento: "" });
    expect(validarTudo("funcionario", dados, HOJE)).toEqual({});
  });
});

describe("camposDoFormulario", () => {
  it("estudante", () => {
    expect(camposDoFormulario("estudante", "nova")).toEqual([
      "nome",
      "email",
      "matricula",
      "nascimento",
      "pais",
      "ies",
      "usuario",
      "senha",
      "confirmacao",
      "aceite",
    ]);
  });

  it("funcionário em IES existente", () => {
    expect(camposDoFormulario("funcionario", "existente")).toEqual([
      "nome",
      "email",
      "formacao",
      "ies",
      "chave",
      "usuario",
      "senha",
      "confirmacao",
      "aceite",
    ]);
  });
});

describe("hojeEmBrasilia", () => {
  it("à 1h UTC do dia 6 ainda é dia 5 em Brasília", () => {
    expect(hojeEmBrasilia(new Date("2026-12-06T01:00:00Z"))).toBe("2026-12-05");
  });

  it("às 3h UTC do dia 6 já é dia 6 em Brasília", () => {
    expect(hojeEmBrasilia(new Date("2026-12-06T03:00:00Z"))).toBe("2026-12-06");
  });
});

describe("nascimentoMaisRecente", () => {
  it.each([
    ["2026-12-05", "2008-12-05"],
    ["2026-03-01", "2008-03-01"],
    ["2026-02-28", "2008-02-28"],
    ["2028-02-29", "2010-02-28"],
  ])("em %s, quem nasceu até %s já tem 18 anos", (hoje, esperado) => {
    expect(nascimentoMaisRecente(hoje)).toBe(esperado);
    expect(validarCampo("nascimento", com({ nascimento: esperado }), hoje)).toBeUndefined();
  });
});
