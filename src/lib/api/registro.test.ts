import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { SECOES } from "@/lib/registro/secoes";
import type { NotasDoRegistro, RegistroDiario } from "@/lib/registro/tipos";
import { ErroApi, ErroDeRede } from "./erros";
import { buscarRegistroDoDia, salvarRegistroDoDia } from "./registro";

const CAMINHO = "/api-seed/estudante/formularios-base/respostas";
const DATA = "2026-12-07";

const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 4])) as NotasDoRegistro;

function registro(id: number, data = DATA): RegistroDiario {
  return { ...notas, id, dataPreenchimento: data };
}

type Chamada = { metodo: string; caminho: string; consulta: URLSearchParams; corpo: unknown };

function servidorDoRegistro({
  existentes = [] as RegistroDiario[],
  statusDoPut = 200,
  statusDoPost = 201,
} = {}) {
  const chamadas: Chamada[] = [];
  const cabecalhosDoPost: Headers[] = [];
  servidor.use(
    http.get(CAMINHO, ({ request }) => {
      const url = new URL(request.url);
      chamadas.push({
        metodo: "GET",
        caminho: url.pathname,
        consulta: url.searchParams,
        corpo: null,
      });
      return HttpResponse.json({
        content: existentes,
        page: 0,
        size: 1,
        totalElements: existentes.length,
        totalPages: existentes.length ? 1 : 0,
      });
    }),
    http.post(CAMINHO, async ({ request }) => {
      const url = new URL(request.url);
      const corpo = await request.json();
      chamadas.push({ metodo: "POST", caminho: url.pathname, consulta: url.searchParams, corpo });
      cabecalhosDoPost.push(request.headers);
      if (statusDoPost !== 201) {
        return HttpResponse.json({ status: statusDoPost }, { status: statusDoPost });
      }
      return HttpResponse.json(registro(200), { status: 201 });
    }),
    http.put(`${CAMINHO}/:id`, async ({ request, params }) => {
      const url = new URL(request.url);
      const corpo = await request.json();
      chamadas.push({ metodo: "PUT", caminho: url.pathname, consulta: url.searchParams, corpo });
      if (statusDoPut !== 200) {
        return HttpResponse.json({ status: statusDoPut }, { status: statusDoPut });
      }
      return HttpResponse.json(registro(Number(params.id)));
    }),
  );
  return { chamadas, cabecalhosDoPost };
}

function resumo(chamadas: Chamada[]) {
  return chamadas.map(({ metodo, caminho }) => `${metodo} ${caminho}`);
}

describe("buscarRegistroDoDia", () => {
  it("devolve o registro do dia, consultando só aquela data", async () => {
    const { chamadas } = servidorDoRegistro({ existentes: [registro(130)] });

    await expect(buscarRegistroDoDia(DATA)).resolves.toMatchObject({ id: 130 });

    const consulta = chamadas[0]?.consulta;
    expect(consulta?.get("dataInicio")).toBe(DATA);
    expect(consulta?.get("dataFim")).toBe(DATA);
    expect(consulta?.get("size")).toBe("1");
  });

  it("devolve null quando o dia não tem registro", async () => {
    servidorDoRegistro();
    await expect(buscarRegistroDoDia(DATA)).resolves.toBeNull();
  });
});

describe("salvarRegistroDoDia", () => {
  it("cria com a data do preenchimento quando o dia não tem registro", async () => {
    const { chamadas } = servidorDoRegistro();

    await expect(
      salvarRegistroDoDia({ data: DATA, notas, anotacao: "Dia bom" }),
    ).resolves.toMatchObject({ id: 200 });

    expect(resumo(chamadas)).toEqual([`GET ${CAMINHO}`, `POST ${CAMINHO}`]);
    expect(chamadas[1]?.corpo).toEqual({
      ...notas,
      anotacao: "Dia bom",
      dataPreenchimento: DATA,
    });
  });

  it("atualiza o registro que já existe na data, sem criar outro", async () => {
    const { chamadas } = servidorDoRegistro({ existentes: [registro(130)] });

    await expect(salvarRegistroDoDia({ data: DATA, notas, anotacao: "" })).resolves.toMatchObject({
      id: 130,
    });

    expect(resumo(chamadas)).toEqual([`GET ${CAMINHO}`, `PUT ${CAMINHO}/130`]);
    expect(chamadas[1]?.corpo).toEqual(notas);
  });

  it("com o id conhecido, atualiza direto, sem consultar", async () => {
    const { chamadas } = servidorDoRegistro();

    await salvarRegistroDoDia({ data: DATA, notas, anotacao: "" }, 130);

    expect(resumo(chamadas)).toEqual([`PUT ${CAMINHO}/130`]);
  });

  it("se o id conhecido não existe mais, consulta a data e cria", async () => {
    const { chamadas } = servidorDoRegistro({ statusDoPut: 404 });

    await expect(
      salvarRegistroDoDia({ data: DATA, notas, anotacao: "" }, 130),
    ).resolves.toMatchObject({ id: 200 });

    expect(resumo(chamadas)).toEqual([`PUT ${CAMINHO}/130`, `GET ${CAMINHO}`, `POST ${CAMINHO}`]);
  });

  it("deixa o erro da API subir", async () => {
    servidorDoRegistro({ statusDoPost: 500 });

    const erro = await salvarRegistroDoDia({ data: DATA, notas, anotacao: "" }).catch(
      (e: unknown) => e,
    );

    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 500 });
  });

  it("deixa o erro de rede subir", async () => {
    servidor.use(http.get(CAMINHO, () => HttpResponse.error()));

    await expect(salvarRegistroDoDia({ data: DATA, notas, anotacao: "" })).rejects.toBeInstanceOf(
      ErroDeRede,
    );
  });

  it("manda o token de CSRF ao criar", async () => {
    document.cookie = "XSRF-TOKEN=abc; path=/";
    const { cabecalhosDoPost } = servidorDoRegistro();

    await salvarRegistroDoDia({ data: DATA, notas, anotacao: "" });

    expect(cabecalhosDoPost[0]?.get("X-XSRF-TOKEN")).toBe("abc");
  });
});
