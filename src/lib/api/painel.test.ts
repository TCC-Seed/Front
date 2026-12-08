import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { buscarPainel, LIMITE_DE_PAGINAS } from "./painel";

const RESPOSTAS = "/api-seed/funcionario/formularios-base/respostas";
const ANOTACOES = `${RESPOSTAS}/anotacoes`;
const PERIODO = { dataInicio: "2026-11-09", dataFim: "2026-12-08" };

function paginas(caminho: string, totalPages: number, pedidas: URLSearchParams[]) {
  return http.get(caminho, ({ request }) => {
    const consulta = new URL(request.url).searchParams;
    pedidas.push(consulta);
    const page = Number(consulta.get("page"));
    return HttpResponse.json({
      content: [{ id: page, token: `t-${page}`, dataPreenchimento: "2026-12-08" }],
      page,
      size: 100,
      totalElements: totalPages,
      totalPages,
    });
  });
}

describe("buscarPainel", () => {
  it("busca todas as páginas das duas rotas com o período", async () => {
    const pedidasDasRespostas: URLSearchParams[] = [];
    const pedidasDasAnotacoes: URLSearchParams[] = [];
    servidor.use(
      paginas(RESPOSTAS, 3, pedidasDasRespostas),
      paginas(ANOTACOES, 1, pedidasDasAnotacoes),
    );

    const dados = await buscarPainel(PERIODO);

    expect(dados.respostas.map(({ id }) => id)).toEqual([0, 1, 2]);
    expect(dados.anotacoes.map(({ id }) => id)).toEqual([0]);
    expect(dados.cortado).toBe(false);
    expect(pedidasDasRespostas.map((consulta) => consulta.get("page")).toSorted()).toEqual([
      "0",
      "1",
      "2",
    ]);
    expect(Object.fromEntries(pedidasDasRespostas[0] ?? [])).toMatchObject({
      dataInicio: "2026-11-09",
      dataFim: "2026-12-08",
      ordem: "desc",
      size: "100",
    });
  });

  it("não pede página a mais quando o período está vazio", async () => {
    const pedidas: URLSearchParams[] = [];
    servidor.use(paginas(RESPOSTAS, 0, pedidas), paginas(ANOTACOES, 0, []));

    await buscarPainel(PERIODO);

    expect(pedidas).toHaveLength(1);
  });

  it("para no limite de páginas e avisa que cortou", async () => {
    const pedidas: URLSearchParams[] = [];
    servidor.use(paginas(RESPOSTAS, LIMITE_DE_PAGINAS + 5, pedidas), paginas(ANOTACOES, 1, []));

    const dados = await buscarPainel(PERIODO);

    expect(pedidas).toHaveLength(LIMITE_DE_PAGINAS);
    expect(dados.cortado).toBe(true);
  });

  it("falha quando uma das rotas falha", async () => {
    servidor.use(
      paginas(RESPOSTAS, 1, []),
      http.get(ANOTACOES, () => new HttpResponse(null, { status: 500 })),
    );

    await expect(buscarPainel(PERIODO)).rejects.toMatchObject({ status: 500 });
  });
});
