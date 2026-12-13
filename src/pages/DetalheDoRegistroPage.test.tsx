import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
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

function apiComDetalhe(registros: RegistroDiario[]) {
  const manipuladores = [
    http.get(`${CAMINHO_DOS_REGISTROS}/:id`, ({ params }) => {
      const achado = registros.find(({ id }) => id === Number(params.id));
      return achado
        ? HttpResponse.json(achado)
        : HttpResponse.json({ message: "Não encontrado" }, { status: 404 });
    }),
    historicoNaApi(registros),
  ];
  return { manipuladores };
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

describe("sem exclusão do registro (ajuste de 13/12)", () => {
  it("o detalhe não oferece excluir o registro", async () => {
    const { manipuladores } = apiComDetalhe([PASSADO]);
    abrirNaConta(detalhe(5), "estudante", ...manipuladores);
    expect(await screen.findByRole("list", { name: "Notas do dia" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Excluir/ })).not.toBeInTheDocument();
  });
});
