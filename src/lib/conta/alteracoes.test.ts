import { describe, expect, it } from "vitest";
import { alteracoesDoPerfil } from "./alteracoes";
import type { CamposDoEstudante, CamposDoFuncionario } from "./perfil";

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

describe("alteracoesDoPerfil", () => {
  it("nada mudou devolve objeto vazio", () => {
    expect(alteracoesDoPerfil(estudante, { ...estudante })).toEqual({});
  });

  it("só o nome, aparado", () => {
    expect(alteracoesDoPerfil(estudante, { ...estudante, nome: "  Ana  " })).toEqual({
      nome: "Ana",
    });
  });

  it("espaços em volta do mesmo valor não contam como mudança", () => {
    expect(alteracoesDoPerfil(funcionario, { ...funcionario, formacao: " Psicologia " })).toEqual(
      {},
    );
  });

  it("e-mail em maiúsculas igual ao atual não muda", () => {
    expect(alteracoesDoPerfil(estudante, { ...estudante, email: "ANA@X.COM" })).toEqual({});
  });

  it("e-mail novo vai em minúsculas", () => {
    expect(alteracoesDoPerfil(funcionario, { ...funcionario, email: " Nova@IES.br " })).toEqual({
      email: "nova@ies.br",
    });
  });

  it("gênero vazio não é enviado", () => {
    expect(
      alteracoesDoPerfil({ ...estudante, genero: "FEMININO" }, { ...estudante, genero: "" }),
    ).toEqual({});
  });

  it("gênero escolhido é enviado", () => {
    expect(alteracoesDoPerfil(estudante, { ...estudante, genero: "NAO_INFORMAR" })).toEqual({
      genero: "NAO_INFORMAR",
    });
  });

  it("vários campos de uma vez", () => {
    expect(
      alteracoesDoPerfil(estudante, {
        ...estudante,
        username: "ana2",
        matricula: "2026002",
        nascimento: "2001-01-01",
      }),
    ).toEqual({ username: "ana2", matricula: "2026002", nascimento: "2001-01-01" });
  });
});
