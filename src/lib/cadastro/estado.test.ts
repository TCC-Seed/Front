import { describe, expect, it } from "vitest";
import { DADOS_INICIAIS, ESTADO_INICIAL, reduzirCadastro } from "./estado";

const HOJE = "2026-12-05";

describe("reduzirCadastro", () => {
  it("começa vazio, com o Brasil escolhido e sem erros", () => {
    expect(ESTADO_INICIAL.dados).toEqual(DADOS_INICIAIS);
    expect(DADOS_INICIAIS.pais).toBe("Brasil");
    expect(DADOS_INICIAIS.aceite).toBe(false);
    expect(ESTADO_INICIAL.erros).toEqual({});
  });

  it("não valida o campo antes de ser tocado", () => {
    const estado = reduzirCadastro(ESTADO_INICIAL, {
      tipo: "alterar",
      alteracoes: { usuario: "ana silva" },
      hoje: HOJE,
    });
    expect(estado.dados.usuario).toBe("ana silva");
    expect(estado.erros.usuario).toBeUndefined();
  });

  it("ao sair do campo, valida", () => {
    const digitado = reduzirCadastro(ESTADO_INICIAL, {
      tipo: "alterar",
      alteracoes: { usuario: "ana silva" },
      hoje: HOJE,
    });
    const estado = reduzirCadastro(digitado, { tipo: "sair", campo: "usuario", hoje: HOJE });
    expect(estado.erros.usuario).toBe("O usuário não pode ter espaços.");
  });

  it("depois de tocado, o erro some assim que o valor fica certo", () => {
    let estado = reduzirCadastro(ESTADO_INICIAL, { tipo: "sair", campo: "usuario", hoje: HOJE });
    expect(estado.erros.usuario).toBe("Informe o usuário.");
    estado = reduzirCadastro(estado, {
      tipo: "alterar",
      alteracoes: { usuario: "ana" },
      hoje: HOJE,
    });
    expect(estado.erros.usuario).toBeUndefined();
  });

  it("mudar a senha revalida a confirmação já tocada", () => {
    let estado = reduzirCadastro(ESTADO_INICIAL, {
      tipo: "alterar",
      alteracoes: { senha: "12345678", confirmacao: "12345678" },
      hoje: HOJE,
    });
    estado = reduzirCadastro(estado, { tipo: "sair", campo: "confirmacao", hoje: HOJE });
    expect(estado.erros.confirmacao).toBeUndefined();
    estado = reduzirCadastro(estado, {
      tipo: "alterar",
      alteracoes: { senha: "123456789" },
      hoje: HOJE,
    });
    expect(estado.erros.confirmacao).toBe("As senhas não conferem.");
  });

  it("mostrar erros troca os erros dos campos validados e marca todos como tocados", () => {
    const estado = reduzirCadastro(
      { ...ESTADO_INICIAL, erros: { nome: "antigo" } },
      { tipo: "mostrarErros", campos: ["nome", "email"], erros: { email: "novo" } },
    );
    expect(estado.erros).toEqual({ email: "novo" });
    expect(estado.tocados).toEqual({ nome: true, email: true });
  });

  it("limpar apaga tudo, inclusive a senha", () => {
    const preenchido = reduzirCadastro(ESTADO_INICIAL, {
      tipo: "alterar",
      alteracoes: { senha: "segredo123", nome: "Rui" },
      hoje: HOJE,
    });
    expect(reduzirCadastro(preenchido, { tipo: "limpar" })).toEqual(ESTADO_INICIAL);
  });
});
