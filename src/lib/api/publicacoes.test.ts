import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import {
  atualizarPublicacao,
  buscarPublicacao,
  criarPublicacao,
  excluirPublicacao,
  listarPublicacoes,
} from "./publicacoes";

const publicacao = {
  id: 8,
  titulo: "Acolhimento no campus",
  descricao: "Atividade aberta à comunidade acadêmica.",
  dataPublicacao: "2026-12-01",
  categorias: ["BEM_ESTAR"],
};

const pedido = {
  titulo: publicacao.titulo,
  descricao: publicacao.descricao,
  dataPublicacao: publicacao.dataPublicacao,
  categorias: publicacao.categorias,
};

describe("API de publicações", () => {
  it("lista publicações e encaminha o sinal de cancelamento", async () => {
    const controlador = new AbortController();
    let requisicaoRecebida: Request | undefined;
    servidor.use(
      http.get("/api-seed/publicacoes", ({ request }) => {
        requisicaoRecebida = request;
        return HttpResponse.json([publicacao]);
      }),
    );

    await expect(listarPublicacoes(controlador.signal)).resolves.toEqual([publicacao]);
    expect(requisicaoRecebida?.method).toBe("GET");
    expect(requisicaoRecebida?.signal.aborted).toBe(false);
  });

  it("busca uma publicação pelo identificador", async () => {
    servidor.use(http.get("/api-seed/publicacoes/:id", () => HttpResponse.json(publicacao)));

    await expect(buscarPublicacao(publicacao.id)).resolves.toEqual(publicacao);
  });

  it("cria uma publicação com o método POST e o corpo informado", async () => {
    let corpoRecebido: unknown;
    servidor.use(
      http.post("/api-seed/publicacoes", async ({ request }) => {
        corpoRecebido = await request.json();
        return HttpResponse.json(publicacao, { status: 201 });
      }),
    );

    await expect(criarPublicacao(pedido)).resolves.toEqual(publicacao);
    expect(corpoRecebido).toEqual(pedido);
  });

  it("atualiza uma publicação existente", async () => {
    let metodoRecebido = "";
    let corpoRecebido: unknown;
    servidor.use(
      http.put("/api-seed/publicacoes/:id", async ({ request }) => {
        metodoRecebido = request.method;
        corpoRecebido = await request.json();
        return HttpResponse.json(publicacao);
      }),
    );

    await expect(atualizarPublicacao(publicacao.id, pedido)).resolves.toEqual(publicacao);
    expect(metodoRecebido).toBe("PUT");
    expect(corpoRecebido).toEqual(pedido);
  });

  it("exclui uma publicação e aceita resposta sem corpo", async () => {
    let metodoRecebido = "";
    servidor.use(
      http.delete("/api-seed/publicacoes/:id", ({ request }) => {
        metodoRecebido = request.method;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(excluirPublicacao(publicacao.id)).resolves.toBeUndefined();
    expect(metodoRecebido).toBe("DELETE");
  });
});
