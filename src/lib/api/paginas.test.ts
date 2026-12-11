import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { LIMITE_DE_PAGINAS, buscarTodasAsPaginas } from "./paginas";

describe("busca paginada", () => {
  it("busca a primeira página mesmo quando a API não retorna páginas", async () => {
    const requisicoes: string[] = [];
    servidor.use(
      http.get("/api-seed/itens", ({ request }) => {
        requisicoes.push(new URL(request.url).search);
        return HttpResponse.json({ content: [], totalPages: 0, page: 0 });
      }),
    );

    await expect(buscarTodasAsPaginas("/itens", { filtro: "todos" })).resolves.toEqual({
      itens: [],
      cortado: false,
    });
    expect(requisicoes).toEqual(["?filtro=todos&page=0"]);
  });

  it("combina todas as páginas em lotes e preserva os parâmetros", async () => {
    const requisicoes: number[] = [];
    servidor.use(
      http.get("/api-seed/itens", ({ request }) => {
        const url = new URL(request.url);
        requisicoes.push(Number(url.searchParams.get("page")));
        expect(url.searchParams.get("status")).toBe("publicada");
        return HttpResponse.json({
          content: [Number(url.searchParams.get("page"))],
          totalPages: 6,
          page: Number(url.searchParams.get("page")),
        });
      }),
    );

    await expect(buscarTodasAsPaginas<number>("/itens", { status: "publicada" })).resolves.toEqual({
      itens: [0, 1, 2, 3, 4, 5],
      cortado: false,
    });
    expect(requisicoes.toSorted((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("limita a leitura ao máximo configurado e informa que houve corte", async () => {
    const paginas: number[] = [];
    servidor.use(
      http.get("/api-seed/itens", ({ request }) => {
        const pagina = Number(new URL(request.url).searchParams.get("page"));
        paginas.push(pagina);
        return HttpResponse.json({
          content: [pagina],
          totalPages: LIMITE_DE_PAGINAS + 1,
          page: pagina,
        });
      }),
    );

    const resultado = await buscarTodasAsPaginas<number>("/itens", {});

    expect(resultado.itens).toHaveLength(LIMITE_DE_PAGINAS);
    expect(resultado.cortado).toBe(true);
    expect(paginas).toHaveLength(LIMITE_DE_PAGINAS);
    expect(Math.max(...paginas)).toBe(LIMITE_DE_PAGINAS - 1);
  });

  it("rejeita a operação quando uma página posterior falha", async () => {
    servidor.use(
      http.get("/api-seed/itens", ({ request }) => {
        const pagina = new URL(request.url).searchParams.get("page");
        if (pagina === "2") return HttpResponse.json({ status: 500 }, { status: 500 });
        return HttpResponse.json({ content: [pagina], totalPages: 3, page: Number(pagina) });
      }),
    );

    await expect(buscarTodasAsPaginas("/itens", {})).rejects.toMatchObject({ status: 500 });
  });
});
