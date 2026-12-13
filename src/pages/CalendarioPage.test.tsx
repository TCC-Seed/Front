import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Evento } from "@/lib/api/eventos";
import { abrirNaConta } from "@/test/conta";

const CALENDARIO = "/app/estudante/calendario";
const EVENTOS = "/app/funcionario/eventos";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-09T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

function evento(
  id: number,
  titulo: string,
  dataInicio: string,
  extra: Partial<Evento> = {},
): Evento {
  return {
    id,
    titulo,
    dataInicio,
    horaInicio: null,
    dataFim: null,
    link: null,
    descricao: null,
    categorias: ["Saúde mental e emocional"],
    iesIds: [3],
    ...extra,
  };
}

const RODA = evento(1, "Roda de conversa sobre ansiedade", "2026-12-15", {
  horaInicio: "14:00",
  link: "https://unb.br/roda",
  descricao: "Na sala 10.",
});
const SEMANA = evento(2, "Semana do sono", "2026-12-08", {
  dataFim: "2026-12-11",
  categorias: ["Sono e descanso"],
});
const PASSADO = evento(3, "Campanha antiga", "2026-11-20");
const JANEIRO = evento(4, "Volta às aulas", "2027-01-12", { categorias: ["Bem-estar acadêmico"] });

type Resposta = () => Response | Promise<Response>;

function eventosNaApi(inicial: Evento[], respostaDaEscrita?: Resposta) {
  const lista = [...inicial];
  const corpos: Array<Record<string, unknown>> = [];
  const excluidos: number[] = [];
  let proximoId = 100;
  const manipuladores = [
    http.get("/api-seed/eventos", () => HttpResponse.json(lista)),
    http.get("/api-seed/eventos/:id", ({ params }) => {
      const achado = lista.find(({ id }) => id === Number(params.id));
      return achado ? HttpResponse.json(achado) : new HttpResponse(null, { status: 404 });
    }),
    http.post("/api-seed/eventos", async ({ request }) => {
      const corpo = (await request.json()) as Omit<Evento, "id" | "iesIds">;
      corpos.push(corpo);
      if (respostaDaEscrita) return respostaDaEscrita();
      const criado = { ...corpo, id: proximoId++, iesIds: [3] };
      lista.push(criado);
      return HttpResponse.json(criado, { status: 201 });
    }),
    http.put("/api-seed/eventos/:id", async ({ params, request }) => {
      const corpo = (await request.json()) as Omit<Evento, "id">;
      corpos.push(corpo);
      if (respostaDaEscrita) return respostaDaEscrita();
      const posicao = lista.findIndex(({ id }) => id === Number(params.id));
      lista[posicao] = { ...corpo, id: Number(params.id) };
      return HttpResponse.json(lista[posicao]);
    }),
    http.delete("/api-seed/eventos/:id", async ({ params }) => {
      excluidos.push(Number(params.id));
      if (respostaDaEscrita) return respostaDaEscrita();
      lista.splice(
        lista.findIndex(({ id }) => id === Number(params.id)),
        1,
      );
      return new HttpResponse(null, { status: 204 });
    }),
  ];
  return { corpos, excluidos, manipuladores };
}

async function titulosDe(rotulo: string) {
  const lista = await screen.findByRole("list", { name: rotulo });
  return within(lista)
    .getAllByRole("link")
    .map((link) => link.querySelector("span span")?.textContent);
}

describe("calendário do estudante (RF-4 a RF-8, RF-10)", () => {
  it("abre no mês de hoje, com os dias marcados e hoje destacado", async () => {
    abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([RODA, SEMANA, PASSADO]).manipuladores);
    expect(
      await screen.findByRole("heading", { level: 2, name: "Dezembro de 2026" }),
    ).toBeVisible();
    const grade = screen.getByRole("table", { name: "Dias de Dezembro de 2026" });
    expect(within(grade).getByRole("button", { name: "15/12, 1 evento" })).toBeInTheDocument();
    for (const dia of ["8", "9", "10", "11"]) {
      expect(
        within(grade).getByRole("button", { name: `${dia}/12, 1 evento` }),
      ).toBeInTheDocument();
    }
    expect(within(grade).getByRole("button", { name: "12/12" })).toBeInTheDocument();
    expect(within(grade).getByRole("button", { name: "9/12, 1 evento" })).toHaveAttribute(
      "aria-current",
      "date",
    );
    expect(screen.queryByRole("link", { name: /Novo evento/ })).not.toBeInTheDocument();
  });

  it("mostra os eventos de hoje e, ao tocar num dia, os daquele dia", async () => {
    abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([RODA, SEMANA]).manipuladores);
    expect(await titulosDe("Eventos do dia")).toEqual(["Semana do sono"]);
    await userEvent.click(screen.getByRole("button", { name: "15/12, 1 evento" }));
    expect(
      screen.getByRole("heading", { level: 2, name: "Terça-feira, 15/12/2026" }),
    ).toBeVisible();
    expect(await titulosDe("Eventos do dia")).toEqual(["Roda de conversa sobre ansiedade"]);
    await userEvent.click(screen.getByRole("button", { name: "16/12" }));
    expect(screen.getByText("Nenhum evento neste dia.")).toBeInTheDocument();
  });

  it("lista os próximos do mais perto ao mais longe, sem os passados, com data e hora", async () => {
    abrirNaConta(
      CALENDARIO,
      "estudante",
      ...eventosNaApi([JANEIRO, RODA, PASSADO, SEMANA]).manipuladores,
    );
    expect(await titulosDe("Próximos eventos")).toEqual([
      "Semana do sono",
      "Roda de conversa sobre ansiedade",
      "Volta às aulas",
    ]);
    const lista = screen.getByRole("list", { name: "Próximos eventos" });
    expect(lista).toHaveTextContent("08/12 a 11/12");
    expect(lista).toHaveTextContent("15/12, às 14:00");
  });

  it("troca de mês pelas setas e guarda o mês no endereço", async () => {
    const app = abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([JANEIRO]).manipuladores);
    await userEvent.click(await screen.findByRole("button", { name: "Próximo mês" }));
    expect(screen.getByRole("heading", { level: 2, name: "Janeiro de 2027" })).toBeVisible();
    expect(screen.getByRole("button", { name: "12/01, 1 evento" })).toBeInTheDocument();
    expect(app.roteador.state.location.search).toBe("?mes=2027-01");
    await userEvent.click(screen.getByRole("button", { name: "Mês anterior" }));
    await userEvent.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(screen.getByRole("heading", { level: 2, name: "Novembro de 2026" })).toBeVisible();
  });

  it("mostra Ver mais quando há mais de 10 próximos", async () => {
    const muitos = Array.from({ length: 12 }, (_, posicao) =>
      evento(
        10 + posicao,
        `Evento ${posicao + 1}`,
        `2026-12-${String(10 + posicao).padStart(2, "0")}`,
      ),
    );
    abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi(muitos).manipuladores);
    expect(await titulosDe("Próximos eventos")).toHaveLength(10);
    await userEvent.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(await titulosDe("Próximos eventos")).toHaveLength(12);
    expect(screen.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
  });

  it("filtra o mês e a lista por seção", async () => {
    abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([RODA, SEMANA]).manipuladores);
    await titulosDe("Próximos eventos");
    await userEvent.selectOptions(screen.getByLabelText("Seção"), "Sono e descanso");
    expect(await titulosDe("Próximos eventos")).toEqual(["Semana do sono"]);
    expect(screen.getByRole("button", { name: "15/12" })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Seção"), "Alimentação");
    expect(screen.getByText("Nenhum evento de Alimentação.")).toBeInTheDocument();
  });

  it("sem eventos, avisa", async () => {
    abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([]).manipuladores);
    expect(await screen.findByText("Nenhum evento marcado.")).toBeInTheDocument();
  });

  it("com erro, oferece Tentar de novo", async () => {
    let falhar = true;
    abrirNaConta(
      CALENDARIO,
      "estudante",
      http.get("/api-seed/eventos", () =>
        falhar
          ? HttpResponse.json({ message: "Erro" }, { status: 500 })
          : HttpResponse.json([RODA]),
      ),
    );
    const tentar = await screen.findByRole("button", { name: "Tentar de novo" }, { timeout: 3000 });
    falhar = false;
    await userEvent.click(tentar);
    expect(await titulosDe("Próximos eventos")).toEqual(["Roda de conversa sobre ansiedade"]);
  });
});

describe("detalhe do evento (RF-9)", () => {
  it("o estudante vê datas, hora, seções, descrição e Abrir link, sem Editar nem Excluir", async () => {
    const app = abrirNaConta(CALENDARIO, "estudante", ...eventosNaApi([RODA]).manipuladores);
    await userEvent.click(
      within(await screen.findByRole("list", { name: "Próximos eventos" })).getByRole("link"),
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Roda de conversa sobre ansiedade" }),
    ).toBeVisible();
    expect(app.roteador.state.location.pathname).toBe(`${CALENDARIO}/1`);
    expect(screen.getByRole("list", { name: "Quando" })).toHaveTextContent(
      "Terça-feira, 15/12/2026",
    );
    expect(screen.getByText("Às 14:00")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Seções" })).toHaveTextContent(
      "Saúde mental e emocional",
    );
    expect(screen.getByText("Na sala 10.")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Abrir link" });
    expect(link).toHaveAttribute("href", "https://unb.br/roda");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.queryByRole("link", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      `${CALENDARIO}?mes=2026-12`,
    );
  });

  it("evento de vários dias mostra o intervalo; link que não é http não vira botão", async () => {
    const estranho = { ...SEMANA, link: "javascript:alert(1)" };
    abrirNaConta(`${CALENDARIO}/2`, "estudante", ...eventosNaApi([estranho]).manipuladores);
    expect(await screen.findByRole("list", { name: "Quando" })).toHaveTextContent(
      "Terça-feira, 08/12/2026 até Sexta-feira, 11/12/2026",
    );
    expect(screen.queryByRole("link", { name: "Abrir link" })).not.toBeInTheDocument();
  });

  it("evento de outra IES ou apagado: não encontrado", async () => {
    abrirNaConta(`${CALENDARIO}/99`, "estudante", ...eventosNaApi([]).manipuladores);
    expect(await screen.findByText("Evento não encontrado.")).toBeInTheDocument();
  });
});

async function preencher(campos: {
  titulo?: string;
  dataInicio?: string;
  dataFim?: string;
  hora?: string;
  link?: string;
  descricao?: string;
  secoes?: string[];
}) {
  const usuario = userEvent.setup();
  if (campos.titulo !== undefined) {
    await usuario.clear(screen.getByLabelText("Título"));
    await usuario.type(screen.getByLabelText("Título"), campos.titulo);
  }
  if (campos.dataInicio !== undefined) {
    await usuario.clear(screen.getByLabelText("Data de início"));
    await usuario.type(screen.getByLabelText("Data de início"), campos.dataInicio);
  }
  if (campos.dataFim !== undefined) {
    await usuario.type(screen.getByLabelText("Data de fim (opcional)"), campos.dataFim);
  }
  if (campos.hora !== undefined) {
    await usuario.clear(screen.getByLabelText("Horário de início (opcional)"));
    if (campos.hora)
      await usuario.type(screen.getByLabelText("Horário de início (opcional)"), campos.hora);
  }
  if (campos.link !== undefined)
    await usuario.type(screen.getByLabelText("Link (opcional)"), campos.link);
  if (campos.descricao !== undefined) {
    await usuario.type(screen.getByLabelText("Descrição (opcional)"), campos.descricao);
  }
  if (campos.secoes?.length) {
    await usuario.click(screen.getByRole("button", { name: "Escolher seções" }));
    for (const secao of campos.secoes) {
      await usuario.click(screen.getByRole("checkbox", { name: secao }));
    }
  }
  return usuario;
}

describe("criar evento (RF-11 a RF-13, RF-16)", () => {
  it("cria com hora e link e volta ao mês do evento com o aviso", async () => {
    const api = eventosNaApi([]);
    const app = abrirNaConta(EVENTOS, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: "Novo evento" }));
    const usuario = await preencher({
      titulo: "  Roda de conversa  ",
      dataInicio: "2027-01-15",
      hora: "14:00",
      link: "https://unb.br/roda",
      secoes: ["Sono e descanso", "Bem-estar geral"],
    });
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));

    expect(await screen.findByText("Evento criado.")).toBeInTheDocument();
    expect(app.roteador.state.location.pathname).toBe(EVENTOS);
    expect(app.roteador.state.location.search).toBe("?mes=2027-01");
    expect(screen.getByRole("heading", { level: 2, name: "Janeiro de 2027" })).toBeVisible();
    expect(api.corpos).toEqual([
      {
        titulo: "Roda de conversa",
        dataInicio: "2027-01-15",
        dataFim: null,
        horaInicio: "14:00",
        link: "https://unb.br/roda",
        descricao: null,
        categorias: ["Bem-estar geral", "Sono e descanso"],
      },
    ]);
    expect(await screen.findByRole("button", { name: "15/01, 1 evento" })).toBeInTheDocument();
  });

  it("aponta os erros sem chamar a API", async () => {
    const api = eventosNaApi([]);
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    const usuario = await preencher({
      dataInicio: "2026-12-20",
      dataFim: "2026-12-19",
      link: "ftp://arquivo",
    });
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));
    expect(screen.getByText("Informe o título.")).toBeInTheDocument();
    expect(screen.getByText("A data de fim não pode ser antes do início.")).toBeInTheDocument();
    expect(screen.getByText("O link precisa começar com http:// ou https://.")).toBeInTheDocument();
    expect(screen.getByText("Marque ao menos uma seção.")).toBeInTheDocument();
    expect(screen.getByLabelText("Título")).toHaveFocus();
    expect(api.corpos).toEqual([]);
  });

  it("o aviso some ao editar o campo (RF-4)", async () => {
    const api = eventosNaApi([]);
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));
    expect(screen.getByText("Informe o título.")).toBeInTheDocument();
    await usuario.type(screen.getByLabelText("Título"), "R");
    expect(screen.queryByText("Informe o título.")).not.toBeInTheDocument();
    expect(screen.getByText("Marque ao menos uma seção.")).toBeInTheDocument();
  });

  it("Limpar tira a data de fim e o horário (RF-3)", async () => {
    const api = eventosNaApi([]);
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    expect(screen.queryByRole("button", { name: "Limpar a data de fim" })).not.toBeInTheDocument();
    const usuario = await preencher({
      titulo: "Semana de jogos",
      dataInicio: "2027-01-15",
      dataFim: "2027-01-17",
      hora: "14:00",
      secoes: ["Lazer e recreação"],
    });
    await usuario.click(screen.getByRole("button", { name: "Limpar a data de fim" }));
    await usuario.click(screen.getByRole("button", { name: "Limpar o horário de início" }));
    expect(screen.getByLabelText("Data de fim (opcional)")).toHaveValue("");
    expect(screen.getByLabelText("Horário de início (opcional)")).toHaveValue("");
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));
    expect(await screen.findByText("Evento criado.")).toBeInTheDocument();
    expect(api.corpos[0]).toMatchObject({ dataFim: null, horaInicio: null });
  });

  it("sem conexão, avisa e fica no formulário", async () => {
    const api = eventosNaApi([], () => HttpResponse.error());
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    const usuario = await preencher({
      titulo: "Palestra",
      dataInicio: "2026-12-20",
      secoes: ["Hidratação"],
    });
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para salvar o evento.",
    );
  });

  it("erro do campo na API aparece no campo", async () => {
    const api = eventosNaApi([], () =>
      HttpResponse.json({ errors: { titulo: "Título muito longo" } }, { status: 400 }),
    );
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    const usuario = await preencher({
      titulo: "Palestra",
      dataInicio: "2026-12-20",
      secoes: ["Hidratação"],
    });
    await usuario.click(screen.getByRole("button", { name: "Salvar evento" }));
    expect(await screen.findByText("Título muito longo")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("dois toques fazem uma chamada só", async () => {
    const api = eventosNaApi([], async () => {
      await delay(50);
      return HttpResponse.json(evento(100, "Palestra", "2026-12-20"), { status: 201 });
    });
    abrirNaConta(`${EVENTOS}/novo`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Novo evento" });
    const usuario = await preencher({
      titulo: "Palestra",
      dataInicio: "2026-12-20",
      secoes: ["Hidratação"],
    });
    const salvar = screen.getByRole("button", { name: "Salvar evento" });
    await usuario.dblClick(salvar);
    expect(await screen.findByText("Evento criado.")).toBeInTheDocument();
    expect(api.corpos).toHaveLength(1);
  });
});

describe("editar e excluir (RF-14)", () => {
  it("edita reenviando os iesIds e mantendo a categoria antiga", async () => {
    const comAntiga = { ...RODA, categorias: ["Saúde mental e emocional", "bem-estar"] };
    const api = eventosNaApi([comAntiga]);
    abrirNaConta(`${EVENTOS}/1`, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: "Editar" }));
    await screen.findByRole("heading", { level: 1, name: "Editar evento" });
    expect(screen.getByLabelText("Título")).toHaveValue("Roda de conversa sobre ansiedade");
    expect(screen.getByLabelText("Horário de início (opcional)")).toHaveValue("14:00");
    const usuario = await preencher({ hora: "16:30" });
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Evento atualizado.")).toBeInTheDocument();
    expect(api.corpos).toEqual([
      {
        titulo: "Roda de conversa sobre ansiedade",
        dataInicio: "2026-12-15",
        dataFim: null,
        horaInicio: "16:30",
        link: "https://unb.br/roda",
        descricao: "Na sala 10.",
        categorias: ["Saúde mental e emocional", "bem-estar"],
        iesIds: [3],
      },
    ]);
    await waitFor(() =>
      expect(screen.getByRole("list", { name: "Próximos eventos" })).toHaveTextContent(
        "15/12, às 16:30",
      ),
    );
  });

  it("exclui depois de confirmar e volta ao calendário", async () => {
    const api = eventosNaApi([RODA]);
    const app = abrirNaConta(`${EVENTOS}/1`, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir o evento?" });
    expect(dialogo).toHaveTextContent(
      "Ele some do calendário dos estudantes. Não dá para desfazer.",
    );
    await userEvent.click(within(dialogo).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Evento excluído.")).toBeInTheDocument();
    expect(api.excluidos).toEqual([1]);
    expect(app.roteador.state.location.pathname).toBe(EVENTOS);
    expect(await screen.findByText("Nenhum evento marcado.")).toBeInTheDocument();
  });

  it("sem conexão, a exclusão avisa dentro da confirmação", async () => {
    const api = eventosNaApi([RODA]);
    abrirNaConta(
      `${EVENTOS}/1`,
      "funcionario",
      http.delete("/api-seed/eventos/:id", () => HttpResponse.error()),
      ...api.manipuladores,
    );
    await userEvent.click(await screen.findByRole("button", { name: "Excluir" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir o evento?" });
    await userEvent.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(
      await within(dialogo).findByText("Sem conexão. Conecte-se para excluir o evento."),
    ).toBeInTheDocument();
  });
});
