import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { buscarPerfil, consultarExclusao, excluirConta, salvarPerfil, trocarSenha } from "./conta";
import { ErroApi } from "./erros";

type Pedido = { metodo: string; caminho: string; corpo: unknown };

function gravar(resposta: () => Response) {
  const pedidos: Pedido[] = [];
  servidor.use(
    http.all("/api-seed/*", async ({ request }) => {
      const texto = await request.text();
      pedidos.push({
        metodo: request.method,
        caminho: new URL(request.url).pathname,
        corpo: texto ? JSON.parse(texto) : undefined,
      });
      return resposta();
    }),
  );
  return pedidos;
}

const funcionario = {
  id: 2,
  email: "bia@ies.br",
  username: "bia",
  nome: "Bia",
  formacao: "Psicologia",
  iesId: 5,
};

describe("API da conta", () => {
  it("busca o perfil pelo caminho do papel", async () => {
    const pedidos = gravar(() => HttpResponse.json(funcionario));
    await expect(buscarPerfil("FUNCIONARIO")).resolves.toEqual(funcionario);
    expect(pedidos).toEqual([
      { metodo: "GET", caminho: "/api-seed/funcionario", corpo: undefined },
    ]);
  });

  it("salva só os campos alterados", async () => {
    const pedidos = gravar(() => HttpResponse.json({ nome: "Ana" }));
    await salvarPerfil("ESTUDANTE", { nome: "Ana" });
    expect(pedidos.at(-1)).toEqual({
      metodo: "PATCH",
      caminho: "/api-seed/estudante",
      corpo: { nome: "Ana" },
    });
  });

  it("troca a senha sem aparar", async () => {
    const pedidos = gravar(() => new HttpResponse(null, { status: 204 }));
    await expect(
      trocarSenha("ESTUDANTE", { senhaAtual: " atual ", novaSenha: " nova1234 " }),
    ).resolves.toBeUndefined();
    expect(pedidos.at(-1)).toEqual({
      metodo: "PATCH",
      caminho: "/api-seed/estudante/senha",
      corpo: { senhaAtual: " atual ", novaSenha: " nova1234 " },
    });
  });

  it("consulta o que a exclusão do funcionário apaga", async () => {
    const pedidos = gravar(() => HttpResponse.json({ ultimoFuncionario: true, estudantes: 3 }));
    await expect(consultarExclusao()).resolves.toEqual({ ultimoFuncionario: true, estudantes: 3 });
    expect(pedidos.at(-1)?.caminho).toBe("/api-seed/funcionario/exclusao");
  });

  it("exclui a conta mandando a senha atual no corpo do DELETE", async () => {
    const pedidos = gravar(() => new HttpResponse(null, { status: 204 }));
    await excluirConta("FUNCIONARIO", "x");
    expect(pedidos.at(-1)).toEqual({
      metodo: "DELETE",
      caminho: "/api-seed/funcionario",
      corpo: { senhaAtual: "x" },
    });
  });

  it("o 409 por campo chega como ErroApi com o campo", async () => {
    gravar(() =>
      HttpResponse.json(
        { status: 409, errors: { email: "Este e-mail já está cadastrado." } },
        { status: 409 },
      ),
    );
    const erro = await salvarPerfil("FUNCIONARIO", { email: "x@y.br" }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({
      status: 409,
      campos: { email: "Este e-mail já está cadastrado." },
    });
  });
});
