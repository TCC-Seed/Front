import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import {
  buscarPaginaDeRegistros,
  buscarRegistro,
  buscarRegistrosDoPeriodo,
  excluirRegistro,
} from "./historico";

const REGISTROS = "/api-seed/estudante/formularios-base/respostas";

describe("histórico na API", () => {
  it("busca todas as páginas do período, em ordem crescente", async () => {
    const pedidas: URLSearchParams[] = [];
    servidor.use(
      http.get(REGISTROS, ({ request }) => {
        const consulta = new URL(request.url).searchParams;
        pedidas.push(consulta);
        const page = Number(consulta.get("page"));
        return HttpResponse.json({
          content: [{ id: page, dataPreenchimento: "2026-12-08" }],
          totalPages: 2,
          page,
        });
      }),
    );
    const registros = await buscarRegistrosDoPeriodo({
      dataInicio: "2026-12-02",
      dataFim: "2026-12-08",
    });
    expect(registros.map(({ id }) => id)).toEqual([0, 1]);
    expect(Object.fromEntries(pedidas[0] ?? [])).toEqual({
      dataInicio: "2026-12-02",
      dataFim: "2026-12-08",
      ordem: "asc",
      page: "0",
      size: "100",
    });
  });

  it("busca uma página de 20, do mais recente ao mais antigo", async () => {
    let pedida: URLSearchParams | undefined;
    servidor.use(
      http.get(REGISTROS, ({ request }) => {
        pedida = new URL(request.url).searchParams;
        return HttpResponse.json({ content: [], totalPages: 3, page: 2 });
      }),
    );
    const pagina = await buscarPaginaDeRegistros(2);
    expect(pagina.page).toBe(2);
    expect(Object.fromEntries(pedida ?? [])).toEqual({ ordem: "desc", page: "2", size: "20" });
  });

  it("busca e exclui um registro pelo id", async () => {
    const excluidos: string[] = [];
    servidor.use(
      http.get(`${REGISTROS}/:id`, ({ params }) =>
        HttpResponse.json({ id: Number(params.id), dataPreenchimento: "2026-12-07" }),
      ),
      http.delete(`${REGISTROS}/:id`, ({ params }) => {
        excluidos.push(String(params.id));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    expect(await buscarRegistro(7)).toMatchObject({ id: 7 });
    await excluirRegistro(7);
    expect(excluidos).toEqual(["7"]);
  });
});
