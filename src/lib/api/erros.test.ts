import { describe, expect, it } from "vitest";
import { ErroApi, ErroDeRede, traduzirCampos, traduzirMensagem, erroDaResposta } from "./erros";

describe("traduzirMensagem", () => {
  it.each([
    ["must not be blank", "Preencha este campo."],
    ["must not be null", "Preencha este campo."],
    ["must not be empty", "Preencha este campo."],
    ["não deve estar em branco", "Preencha este campo."],
    ["não deve ser nulo", "Preencha este campo."],
    ["não deve estar vazio", "Preencha este campo."],
    ["size must be between 3 and 50", "Tamanho inválido."],
    ["size must be between 0 and 5000", "Tamanho inválido."],
    ["tamanho deve ser entre 3 e 50", "Tamanho inválido."],
    ["must be a well-formed email address", "E-mail inválido."],
    ["deve ser um endereço de e-mail bem formado", "E-mail inválido."],
  ])("traduz %j", (mensagem, esperado) => {
    expect(traduzirMensagem(mensagem)).toBe(esperado);
  });

  it.each(["xyz", "", "   ", "must be greater than 0", "deve ser maior que 0"])(
    "mensagem desconhecida %j vira Valor inválido.",
    (mensagem) => {
      expect(traduzirMensagem(mensagem)).toBe("Valor inválido.");
    },
  );

  it("ignora espaços nas pontas e maiúsculas das mensagens conhecidas", () => {
    expect(traduzirMensagem("  Must Not Be Blank ")).toBe("Preencha este campo.");
  });

  it("mantém a mensagem que o backend escreveu para a pessoa", () => {
    expect(traduzirMensagem("A anotação deve ter no máximo 5000 caracteres.")).toBe(
      "A anotação deve ter no máximo 5000 caracteres.",
    );
  });
});

describe("traduzirCampos", () => {
  it("traduz campo a campo", () => {
    expect(
      traduzirCampos({
        username: "must not be blank",
        email: "deve ser um endereço de e-mail bem formado",
      }),
    ).toEqual({ username: "Preencha este campo.", email: "E-mail inválido." });
  });

  it.each([null, undefined, "texto", 42, ["a"]])(
    "sem objeto de erros %j, nenhum campo",
    (valor) => {
      expect(traduzirCampos(valor)).toEqual({});
    },
  );

  it("mensagem que não é texto vira Valor inválido.", () => {
    expect(traduzirCampos({ idade: 3, nome: null })).toEqual({
      idade: "Valor inválido.",
      nome: "Valor inválido.",
    });
  });
});

describe("erroDaResposta", () => {
  it("corpo JSON da API: respondida pela API, com os campos traduzidos", async () => {
    const resposta = Response.json(
      { status: 400, errors: { nome: "must not be blank" } },
      { status: 400 },
    );
    const erro = await erroDaResposta(resposta);
    expect(erro.status).toBe(400);
    expect(erro.campos).toEqual({ nome: "Preencha este campo." });
    expect(erro.respondidaPelaApi).toBe(true);
  });

  it("corpo que não é JSON (ex.: recusa de CORS): não foi a regra da API", async () => {
    const erro = await erroDaResposta(new Response("Invalid CORS request", { status: 403 }));
    expect(erro.status).toBe(403);
    expect(erro.campos).toEqual({});
    expect(erro.respondidaPelaApi).toBe(false);
  });

  it("sem corpo: não foi a regra da API", async () => {
    const erro = await erroDaResposta(new Response(null, { status: 403 }));
    expect(erro.respondidaPelaApi).toBe(false);
  });
});

describe("classes de erro", () => {
  it("ErroApi guarda status e campos", () => {
    const erro = new ErroApi(409, { email: "Valor inválido." });
    expect(erro).toBeInstanceOf(Error);
    expect(erro.name).toBe("ErroApi");
    expect(erro.status).toBe(409);
    expect(erro.campos).toEqual({ email: "Valor inválido." });
    expect(erro.message).toBe("HTTP 409");
  });

  it("ErroApi sem campos tem objeto vazio e, por padrão, veio da API", () => {
    const erro = new ErroApi(401);
    expect(erro.campos).toEqual({});
    expect(erro.respondidaPelaApi).toBe(true);
  });

  it("ErroDeRede guarda a causa", () => {
    const causa = new TypeError("Failed to fetch");
    const erro = new ErroDeRede(causa);
    expect(erro).toBeInstanceOf(Error);
    expect(erro.name).toBe("ErroDeRede");
    expect(erro.cause).toBe(causa);
  });
});
