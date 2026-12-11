import { describe, expect, it } from "vitest";
import { camposDoEstudante, camposDoFuncionario, rotuloDoGenero } from "./perfil";
import type { PerfilDoEstudante, PerfilDoFuncionario } from "@/lib/api/tipos";

const estudante: PerfilDoEstudante = {
  id: 1,
  email: "estudante@exemplo.invalid",
  username: "estudante",
  nome: "Ana Silva",
  matricula: "123",
  nascimento: "2000-01-01",
  genero: null,
  paisOrigem: "Brasil",
  iesId: 10,
};

const funcionario: PerfilDoFuncionario = {
  id: 2,
  email: "funcionario@exemplo.invalid",
  username: "funcionario",
  nome: "Rui Costa",
  formacao: "Psicologia",
  iesId: 10,
};

describe("campos do perfil", () => {
  it("mapeia os campos editáveis do estudante e converte gênero nulo em vazio", () => {
    expect(camposDoEstudante(estudante)).toEqual({
      nome: estudante.nome,
      email: estudante.email,
      username: estudante.username,
      matricula: estudante.matricula,
      nascimento: estudante.nascimento,
      genero: "",
      paisOrigem: estudante.paisOrigem,
    });
  });

  it("preserva o gênero preenchido do estudante", () => {
    expect(camposDoEstudante({ ...estudante, genero: "OUTRO" }).genero).toBe("OUTRO");
  });

  it("mapeia os campos editáveis do funcionário", () => {
    expect(camposDoFuncionario(funcionario)).toEqual({
      nome: funcionario.nome,
      email: funcionario.email,
      username: funcionario.username,
      formacao: funcionario.formacao,
    });
  });

  it.each([
    ["FEMININO", "Feminino"],
    ["MASCULINO", "Masculino"],
    ["OUTRO", "Outro"],
    ["NAO_INFORMAR", "Prefiro não informar"],
  ] as const)("traduz o gênero %s", (genero, rotulo) => {
    expect(rotuloDoGenero(genero)).toBe(rotulo);
  });

  it("usa o rótulo padrão para gênero nulo", () => {
    expect(rotuloDoGenero(null)).toBe("Não informado");
  });
});
