import { describe, expect, it } from "vitest";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { errosDosCampos, mensagemGeralDoSalvamento } from "./erros";

describe("erros do salvamento de perfil", () => {
  it("mantém apenas erros associados a campos editáveis", () => {
    expect(
      errosDosCampos(
        new ErroApi(400, {
          nome: "Nome inválido",
          senha: "Senha inválida",
          matricula: "Matrícula inválida",
        }),
      ),
    ).toEqual({ nome: "Nome inválido", matricula: "Matrícula inválida" });
  });

  it.each([null, new Error("falha")])("ignora erro que não vem da API (%s)", (erro) => {
    expect(errosDosCampos(erro)).toEqual({});
  });

  it("prioriza uma mensagem de erro de rede", () => {
    expect(mensagemGeralDoSalvamento(new ErroDeRede("offline"), false)).toBe(
      "Sem conexão. Conecte-se para salvar.",
    );
  });

  it("não mostra mensagem geral quando há erros específicos de campo", () => {
    expect(
      mensagemGeralDoSalvamento(new ErroApi(400, { email: "Inválido" }), false),
    ).toBeUndefined();
  });

  it.each([
    [true, "E-mail, usuário ou matrícula já usados por outra conta."],
    [false, "E-mail ou usuário já usados por outra conta."],
  ])("explica o conflito de duplicidade com matrícula=%s", (comMatricula, mensagem) => {
    expect(mensagemGeralDoSalvamento(new ErroApi(409), comMatricula)).toBe(mensagem);
  });

  it("usa a mensagem genérica para outras falhas", () => {
    expect(mensagemGeralDoSalvamento(new ErroApi(500), false)).toBe(
      "Não foi possível salvar agora. Tente de novo.",
    );
  });
});
