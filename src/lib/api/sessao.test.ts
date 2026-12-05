import { http, HttpResponse, type JsonBodyType } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { ErroApi } from "./erros";
import { descobrirSessao, entrar, sair } from "./sessao";

const estudante = { id: 1, email: "ana@ies.br", username: "ana", tipo: "ESTUDANTE", nome: "Ana" };
const funcionario = {
  id: 2,
  email: "rui@ies.br",
  username: "rui",
  nome: "Rui",
  formacao: "Psicologia",
  iesId: 1,
};

function responder(caminho: string, status: number, corpo: JsonBodyType = {}) {
  servidor.use(
    http.get(`/api-seed${caminho}`, () =>
      status === 0 ? HttpResponse.error() : HttpResponse.json(corpo, { status }),
    ),
  );
}

describe("descobrirSessao", () => {
  it("com pista válida, consulta só o papel da pista", async () => {
    responder("/estudante", 200, estudante);
    servidor.use(
      http.get("/api-seed/funcionario", () => {
        throw new Error("não devia consultar o funcionário");
      }),
    );
    await expect(descobrirSessao({ tipo: "ESTUDANTE", username: "velho" })).resolves.toEqual({
      tipo: "ESTUDANTE",
      username: "ana",
    });
  });

  it("sem pista, tenta estudante e depois funcionário (401)", async () => {
    responder("/estudante", 401);
    responder("/funcionario", 200, funcionario);
    await expect(descobrirSessao(null)).resolves.toEqual({ tipo: "FUNCIONARIO", username: "rui" });
  });

  it("sem pista, tenta funcionário depois de um 403", async () => {
    responder("/estudante", 403);
    responder("/funcionario", 200, funcionario);
    await expect(descobrirSessao(null)).resolves.toEqual({ tipo: "FUNCIONARIO", username: "rui" });
  });

  it("pista vencida vira visitante", async () => {
    responder("/funcionario", 401);
    await expect(descobrirSessao({ tipo: "FUNCIONARIO", username: "rui" })).resolves.toBeNull();
  });

  it("ninguém logado vira visitante", async () => {
    responder("/estudante", 401);
    responder("/funcionario", 401);
    await expect(descobrirSessao(null)).resolves.toBeNull();
  });

  it("sem rede e com pista, continua com a pista", async () => {
    responder("/estudante", 0);
    await expect(descobrirSessao({ tipo: "ESTUDANTE", username: "ana" })).resolves.toEqual({
      tipo: "ESTUDANTE",
      username: "ana",
    });
  });

  it("sem rede e sem pista vira visitante", async () => {
    responder("/estudante", 0);
    await expect(descobrirSessao(null)).resolves.toBeNull();
  });

  it("erro do servidor não vira visitante: sobe o erro", async () => {
    responder("/estudante", 503);
    const erro = await descobrirSessao({ tipo: "ESTUDANTE", username: "ana" }).catch(
      (e: unknown) => e,
    );
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 503 });
  });
});

describe("entrar e sair", () => {
  it("entrar manda usuário e senha e devolve o usuário", async () => {
    let corpo: unknown;
    servidor.use(
      http.post("/api-seed/auth/login", async ({ request }) => {
        corpo = await request.json();
        return HttpResponse.json({
          id: 1,
          email: "ana@ies.br",
          username: "ana",
          tipo: "ESTUDANTE",
        });
      }),
    );
    await expect(entrar({ username: "ana", senha: "segredo" })).resolves.toMatchObject({
      username: "ana",
      tipo: "ESTUDANTE",
    });
    expect(corpo).toEqual({ username: "ana", senha: "segredo" });
  });

  it("sair chama o logout", async () => {
    let chamou = false;
    servidor.use(
      http.post("/api-seed/auth/logout", () => {
        chamou = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await expect(sair()).resolves.toBeUndefined();
    expect(chamou).toBe(true);
  });
});
