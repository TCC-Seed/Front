import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RegistroDiario } from "@/lib/registro/tipos";
import { abrirNaConta } from "@/test/conta";
import { CAMINHO_DOS_REGISTROS, historicoNaApi, registroDe } from "@/test/historico";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

const PASSADO = registroDe(5, "2026-12-05", { secaoBemEstar: 2, secaoSono: 5 }, "Semana de provas");
const HOJE = registroDe(6, "2026-12-08", { secaoBemEstar: 4 });

function apiComDetalhe(registros: RegistroDiario[], exclusao?: () => Response | Promise<Response>) {
  const excluidos: number[] = [];
  const atuais = [...registros];
  const manipuladores = [
    http.get(`${CAMINHO_DOS_REGISTROS}/:id`, ({ params }) => {
      const achado = atuais.find(({ id }) => id === Number(params.id));
      return achado
        ? HttpResponse.json(achado)
        : HttpResponse.json({ message: "Não encontrado" }, { status: 404 });
    }),
    http.delete(`${CAMINHO_DOS_REGISTROS}/:id`, async ({ params }) => {
      excluidos.push(Number(params.id));
      if (exclusao) return exclusao();
      atuais.splice(
        atuais.findIndex(({ id }) => id === Number(params.id)),
        1,
      );
      return new HttpResponse(null, { status: 204 });
    }),
    historicoNaApi(atuais),
  ];
  return { excluidos, manipuladores };
}

function detalhe(id: number) {
  return `/app/estudante/estatistica/registros/${id}`;
}

describe("detalhe de um dia passado (RF-12, RF-13)", () => {
  it("mostra a data, as 15 seções, as puladas e a anotação", async () => {
    const { manipuladores } = apiComDetalhe([PASSADO, HOJE]);
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Sábado, 05/12/2026" }),
    ).toBeInTheDocument();
    const secoes = screen.getByRole("list", { name: "Notas do dia" });
    expect(within(secoes).getAllByRole("listitem")).toHaveLength(15);
    expect(within(secoes).getByText("Bem-estar geral").closest("li")).toHaveTextContent("Ruim");
    expect(within(secoes).getByText("Sono e descanso").closest("li")).toHaveTextContent(
      "Muito bom",
    );
    expect(within(secoes).getByText("Hidratação").closest("li")).toHaveTextContent("Pulada");
    expect(screen.getByText("Semana de provas")).toBeInTheDocument();
  });

  it("o registro de hoje vai para a tela do Registro", async () => {
    const { manipuladores } = apiComDetalhe([PASSADO, HOJE]);
    const app = abrirNaConta(detalhe(6), "estudante", ...manipuladores);
    await waitFor(() =>
      expect(app.roteador.state.location.pathname).toBe("/app/estudante/registro"),
    );
  });

  it("registro que não existe mostra que não foi encontrado", async () => {
    const { manipuladores } = apiComDetalhe([]);
    abrirNaConta(detalhe(99), "estudante", ...manipuladores);
    expect(await screen.findByText("Registro não encontrado.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/app/estudante/estatistica",
    );
  });
});

async function pedirExclusao() {
  const usuario = userEvent.setup();
  await usuario.click(await screen.findByRole("button", { name: "Excluir registro" }));
  const dialogo = screen.getByRole("dialog", { name: "Excluir o registro de 05/12?" });
  expect(dialogo).toHaveTextContent("Não dá para desfazer.");
  return { usuario, dialogo };
}

describe("excluir um registro (RF-15 a RF-18)", () => {
  it("confirmado, volta à estatística com o aviso, e o registro sumiu", async () => {
    const { excluidos, manipuladores } = apiComDetalhe([PASSADO, HOJE]);
    const app = abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    const { usuario, dialogo } = await pedirExclusao();
    await usuario.click(within(dialogo).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Registro de 05/12 excluído.")).toBeInTheDocument();
    expect(app.roteador.state.location.pathname).toBe("/app/estudante/estatistica");
    expect(excluidos).toEqual([5]);
    const lista = await screen.findByRole("list", { name: "Meus registros" });
    await waitFor(() => expect(within(lista).getAllByRole("listitem")).toHaveLength(1));
  });

  it("cancelar não exclui", async () => {
    const { excluidos, manipuladores } = apiComDetalhe([PASSADO]);
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    const { usuario, dialogo } = await pedirExclusao();
    await usuario.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    expect(dialogo).not.toHaveAttribute("open");
    expect(excluidos).toEqual([]);
  });

  it("sem conexão, avisa e o registro continua", async () => {
    const { manipuladores } = apiComDetalhe([PASSADO], () => HttpResponse.error());
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    const { usuario, dialogo } = await pedirExclusao();
    await usuario.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para excluir o registro.",
    );
  });

  it("outro erro pede para tentar de novo", async () => {
    const { manipuladores } = apiComDetalhe([PASSADO], () =>
      HttpResponse.json({ message: "Erro" }, { status: 500 }),
    );
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    const { usuario, dialogo } = await pedirExclusao();
    await usuario.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Não foi possível excluir agora. Tente de novo.",
    );
  });

  it("dois toques fazem uma exclusão só", async () => {
    const { excluidos, manipuladores } = apiComDetalhe([PASSADO], async () => {
      await delay(50);
      return HttpResponse.json({ message: "Erro" }, { status: 500 });
    });
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    const { usuario, dialogo } = await pedirExclusao();
    await usuario.dblClick(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await within(dialogo).findByRole("alert")).toBeInTheDocument();
    expect(excluidos).toEqual([5]);
  });
});
