import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type {
  FormularioPersonalizado,
  RespostaDoFormulario,
  ResumoDoFormulario,
} from "@/lib/api/formularios";
import { abrirNaConta } from "@/test/conta";

const DO_ESTUDANTE = "/app/estudante/formularios";
const DO_FUNCIONARIO = "/app/funcionario/formularios";
const API_ESTUDANTE = "/api-seed/estudante/formularios-personalizados";
const API_FUNCIONARIO = "/api-seed/funcionario/formularios-personalizados";

const PROVAS: FormularioPersonalizado = {
  id: 1,
  titulo: "Semana de provas",
  perguntas: [
    { id: 10, enunciado: "Como foi a semana?" },
    { id: 11, enunciado: "O que ajudaria?" },
  ],
};

function resumo(
  id: number,
  titulo: string,
  statusResposta: ResumoDoFormulario["statusResposta"],
): ResumoDoFormulario {
  return { id, titulo, quantidadePerguntas: 2, statusResposta };
}

function resposta(
  id: number,
  idUsuario: number,
  textos: Array<string | null>,
  dataPreenchimento = "2026-12-10",
): RespostaDoFormulario {
  return {
    id,
    idUsuario,
    dataPreenchimento,
    preenchida: textos.every(Boolean),
    itens: textos.map((texto, posicao) => ({
      idPergunta: 10 + posicao,
      enunciado: PROVAS.perguntas[posicao]?.enunciado ?? "",
      resposta: texto,
    })),
  };
}

function apiDoEstudante(lista: ResumoDoFormulario[], minhas: RespostaDoFormulario[] = []) {
  const corpos: Array<{ metodo: string; url: string; corpo: unknown }> = [];
  const manipuladores = [
    http.get(API_ESTUDANTE, () => HttpResponse.json(lista)),
    http.get(`${API_ESTUDANTE}/:id`, ({ params }) =>
      Number(params.id) === PROVAS.id
        ? HttpResponse.json(PROVAS)
        : new HttpResponse(null, { status: 404 }),
    ),
    http.get(`${API_ESTUDANTE}/:id/respostas`, () => HttpResponse.json(minhas)),
    http.post(`${API_ESTUDANTE}/:id/respostas`, async ({ request }) => {
      corpos.push({ metodo: "POST", url: request.url, corpo: await request.json() });
      return HttpResponse.json(resposta(50, 7, ["x", null]), { status: 201 });
    }),
    http.put(`${API_ESTUDANTE}/:id/respostas/:idResposta`, async ({ request }) => {
      corpos.push({ metodo: "PUT", url: request.url, corpo: await request.json() });
      return HttpResponse.json(resposta(50, 7, ["x", null]));
    }),
    http.delete(`${API_ESTUDANTE}/:id/respostas/:idResposta`, ({ request }) => {
      corpos.push({ metodo: "DELETE", url: request.url, corpo: null });
      return new HttpResponse(null, { status: 204 });
    }),
  ];
  return { corpos, manipuladores };
}

function pagina<T>(content: T[]) {
  return { content, totalPages: 1, totalElements: content.length, page: 0 };
}

function apiDoFuncionario(
  formularios: FormularioPersonalizado[],
  respostas: RespostaDoFormulario[] = [],
  respostaDaEscrita?: () => Response | Promise<Response>,
) {
  const lista = [...formularios];
  const corpos: Array<{ metodo: string; corpo: unknown }> = [];
  const excluidos: number[] = [];
  const manipuladores = [
    http.get(API_FUNCIONARIO, () =>
      HttpResponse.json(
        pagina(
          lista.map(({ id, titulo, perguntas }) => ({
            id,
            titulo,
            quantidadePerguntas: perguntas.length,
            statusResposta: "nao_respondido",
          })),
        ),
      ),
    ),
    http.get(`${API_FUNCIONARIO}/:id`, ({ params }) => {
      const achado = lista.find(({ id }) => id === Number(params.id));
      return achado ? HttpResponse.json(achado) : new HttpResponse(null, { status: 404 });
    }),
    http.get(`${API_FUNCIONARIO}/:id/respostas`, ({ params, request }) => {
      const formulario = lista.find(({ id }) => id === Number(params.id));
      if (!formulario) return new HttpResponse(null, { status: 404 });
      const tamanho = Number(new URL(request.url).searchParams.get("size"));
      return HttpResponse.json({
        formulario,
        respostas: { ...pagina(respostas.slice(0, tamanho)), totalElements: respostas.length },
      });
    }),
    http.post(API_FUNCIONARIO, async ({ request }) => {
      const corpo = (await request.json()) as { titulo: string };
      corpos.push({ metodo: "POST", corpo });
      if (respostaDaEscrita) return respostaDaEscrita();
      const criado = { id: 99, titulo: corpo.titulo, perguntas: [] };
      lista.push(criado);
      return HttpResponse.json(criado, { status: 201 });
    }),
    http.put(`${API_FUNCIONARIO}/:id`, async ({ request }) => {
      const corpo = await request.json();
      corpos.push({ metodo: "PUT", corpo });
      if (respostaDaEscrita) return respostaDaEscrita();
      return HttpResponse.json(PROVAS);
    }),
    http.delete(`${API_FUNCIONARIO}/:id`, ({ params }) => {
      excluidos.push(Number(params.id));
      lista.splice(
        lista.findIndex(({ id }) => id === Number(params.id)),
        1,
      );
      return new HttpResponse(null, { status: 204 });
    }),
  ];
  return { corpos, excluidos, manipuladores };
}

async function titulosDaLista() {
  const lista = await screen.findByRole("list", { name: "Formulários" });
  return within(lista)
    .getAllByRole("link")
    .map((link) => link.textContent);
}

describe("navegação do estudante (RF-1, RF-2)", () => {
  it("a lupa do cabeçalho abre a FAQ, que volta ao registro", async () => {
    const app = abrirNaConta(DO_ESTUDANTE, "estudante", ...apiDoEstudante([]).manipuladores);
    const cabecalho = await screen.findByRole("banner");
    await userEvent.click(within(cabecalho).getByRole("link", { name: "Perguntas frequentes" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Perguntas frequentes" }),
    ).toBeVisible();
    expect(app.roteador.state.location.pathname).toBe("/app/estudante/faq");
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/app/estudante/registro",
    );
  });

  it("o funcionário não tem a lupa", async () => {
    abrirNaConta(DO_FUNCIONARIO, "funcionario", ...apiDoFuncionario([]).manipuladores);
    const cabecalho = await screen.findByRole("banner");
    await screen.findByRole("heading", { level: 1, name: "Formulários" });
    expect(
      within(cabecalho).queryByRole("link", { name: "Perguntas frequentes" }),
    ).not.toBeInTheDocument();
  });
});

describe("formulários do estudante (RF-8 a RF-12)", () => {
  it("lista com a situação, os que faltam primeiro", async () => {
    abrirNaConta(
      DO_ESTUDANTE,
      "estudante",
      ...apiDoEstudante([
        resumo(1, "Feito", "preenchido"),
        resumo(2, "Pela metade", "incompleto"),
        resumo(3, "Novo", "nao_respondido"),
      ]).manipuladores,
    );
    expect(await titulosDaLista()).toEqual([
      "Novo2 perguntasResponder",
      "Pela metade2 perguntasIncompleto",
      "Feito2 perguntasRespondido",
    ]);
  });

  it("sem formulários, avisa", async () => {
    abrirNaConta(DO_ESTUDANTE, "estudante", ...apiDoEstudante([]).manipuladores);
    expect(await screen.findByText("Sua IES ainda não publicou formulários.")).toBeVisible();
  });

  it("responde só com o que tem texto e volta à lista", async () => {
    const api = apiDoEstudante([resumo(1, "Semana de provas", "nao_respondido")]);
    const app = abrirNaConta(DO_ESTUDANTE, "estudante", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: /Semana de provas/ }));
    expect(await screen.findByText("Suas respostas chegam à IES sem o seu nome.")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Responda ao menos uma pergunta.");
    await userEvent.type(screen.getByLabelText("Como foi a semana?"), "  Puxada  ");
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("Resposta enviada.")).toBeVisible();
    expect(app.roteador.state.location.pathname).toBe(DO_ESTUDANTE);
    expect(api.corpos).toEqual([
      {
        metodo: "POST",
        url: expect.stringContaining("/formularios-personalizados/1/respostas"),
        corpo: { respostas: [{ idPergunta: 10, resposta: "Puxada" }] },
      },
    ]);
  });

  it("já respondido, abre preenchido e salva na tentativa mais recente", async () => {
    const api = apiDoEstudante(
      [resumo(1, "Semana de provas", "incompleto")],
      [resposta(4, 7, ["Antiga", null], "2026-12-01"), resposta(8, 7, ["Cansativa", null])],
    );
    abrirNaConta(`${DO_ESTUDANTE}/1`, "estudante", ...api.manipuladores);
    expect(await screen.findByLabelText("Como foi a semana?")).toHaveValue("Cansativa");
    await userEvent.type(screen.getByLabelText("O que ajudaria?"), "Mais sono");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Resposta atualizada.")).toBeVisible();
    expect(api.corpos).toEqual([
      {
        metodo: "PUT",
        url: expect.stringContaining("/formularios-personalizados/1/respostas/8"),
        corpo: {
          respostas: [
            { idPergunta: 10, resposta: "Cansativa" },
            { idPergunta: 11, resposta: "Mais sono" },
          ],
        },
      },
    ]);
  });

  it("exclui a própria resposta depois de confirmar", async () => {
    const api = apiDoEstudante(
      [resumo(1, "Semana de provas", "preenchido")],
      [resposta(8, 7, ["A", "B"])],
    );
    abrirNaConta(`${DO_ESTUDANTE}/1`, "estudante", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir minha resposta" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir sua resposta?" });
    await userEvent.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await screen.findByText("Resposta excluída.")).toBeVisible();
    expect(api.corpos.map(({ metodo, url }) => [metodo, url.split("/api-seed")[1]])).toEqual([
      ["DELETE", "/estudante/formularios-personalizados/1/respostas/8"],
    ]);
  });

  it("sem conexão, avisa e fica no formulário", async () => {
    abrirNaConta(
      `${DO_ESTUDANTE}/1`,
      "estudante",
      http.post(`${API_ESTUDANTE}/:id/respostas`, () => HttpResponse.error()),
      ...apiDoEstudante([]).manipuladores,
    );
    await userEvent.type(await screen.findByLabelText("Como foi a semana?"), "Bem");
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para enviar.",
    );
  });

  it("formulário de outra IES: não encontrado", async () => {
    abrirNaConta(`${DO_ESTUDANTE}/42`, "estudante", ...apiDoEstudante([]).manipuladores);
    expect(await screen.findByText("Formulário não encontrado.")).toBeVisible();
  });
});

describe("formulários do funcionário (RF-3 a RF-7)", () => {
  it("cria com as perguntas na ordem escolhida", async () => {
    const api = apiDoFuncionario([]);
    const app = abrirNaConta(DO_FUNCIONARIO, "funcionario", ...api.manipuladores);
    expect(await screen.findByText("Nenhum formulário ainda.")).toBeVisible();
    await userEvent.click(screen.getByRole("link", { name: "Novo formulário" }));
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText("Título"), "  Semana de provas ");
    await usuario.type(screen.getByLabelText("Pergunta 1"), "O que ajudaria?");
    await usuario.click(screen.getByRole("button", { name: "Adicionar pergunta" }));
    await usuario.type(screen.getByLabelText("Pergunta 2"), "Como foi a semana?");
    await usuario.click(screen.getByRole("button", { name: "Adicionar pergunta" }));
    await usuario.type(screen.getByLabelText("Pergunta 3"), "Apagar");
    await usuario.click(screen.getByRole("button", { name: "Remover a pergunta 3" }));
    await usuario.click(screen.getByRole("button", { name: "Subir a pergunta 2" }));
    await usuario.click(screen.getByRole("button", { name: "Salvar formulário" }));

    expect(await screen.findByText("Formulário criado.")).toBeVisible();
    expect(app.roteador.state.location.pathname).toBe(DO_FUNCIONARIO);
    expect(api.corpos).toEqual([
      {
        metodo: "POST",
        corpo: {
          titulo: "Semana de provas",
          perguntas: [{ enunciado: "Como foi a semana?" }, { enunciado: "O que ajudaria?" }],
        },
      },
    ]);
  });

  it("aponta título vazio, pergunta vazia e repetida sem chamar a API", async () => {
    const api = apiDoFuncionario([]);
    abrirNaConta(`${DO_FUNCIONARIO}/novo`, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText("Pergunta 1"), "Como foi?");
    await usuario.click(screen.getByRole("button", { name: "Adicionar pergunta" }));
    await usuario.type(screen.getByLabelText("Pergunta 2"), " como FOI? ");
    await usuario.click(screen.getByRole("button", { name: "Adicionar pergunta" }));
    await usuario.click(screen.getByRole("button", { name: "Salvar formulário" }));
    expect(screen.getByText("Informe o título.")).toBeVisible();
    expect(screen.getByText("Essa pergunta já está no formulário.")).toBeVisible();
    expect(screen.getByText("Escreva a pergunta ou remova.")).toBeVisible();
    expect(screen.getByLabelText("Título")).toHaveFocus();
    expect(api.corpos).toEqual([]);
  });

  it("com respostas, as perguntas ficam travadas e só o título muda", async () => {
    const api = apiDoFuncionario([PROVAS], [resposta(1, 7, ["a", "b"])]);
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    expect(await screen.findByText("Já há respostas: as perguntas não mudam mais.")).toBeVisible();
    expect(screen.queryByLabelText("Pergunta 1")).not.toBeInTheDocument();
    const titulo = screen.getByLabelText("Título");
    await userEvent.clear(titulo);
    await userEvent.type(titulo, "Provas finais");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Formulário atualizado.")).toBeVisible();
    expect(api.corpos).toEqual([
      {
        metodo: "PUT",
        corpo: {
          titulo: "Provas finais",
          perguntas: [{ enunciado: "Como foi a semana?" }, { enunciado: "O que ajudaria?" }],
        },
      },
    ]);
  });

  it("sem respostas, edita as perguntas", async () => {
    abrirNaConta(
      `${DO_FUNCIONARIO}/1/editar`,
      "funcionario",
      ...apiDoFuncionario([PROVAS]).manipuladores,
    );
    expect(await screen.findByLabelText("Pergunta 2")).toHaveValue("O que ajudaria?");
  });

  it("o 409 da API vira o aviso das perguntas travadas", async () => {
    const api = apiDoFuncionario([PROVAS], [], () =>
      HttpResponse.json({ message: "conflito" }, { status: 409 }),
    );
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    await userEvent.type(await screen.findByLabelText("Pergunta 2"), " mesmo");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já há respostas: as perguntas não mudam mais.",
    );
  });

  it("com menos de 3 estudantes, mostra só a contagem", async () => {
    abrirNaConta(
      `${DO_FUNCIONARIO}/1`,
      "funcionario",
      ...apiDoFuncionario(
        [PROVAS],
        [
          resposta(1, 7, ["Única", "x"]),
          resposta(2, 7, ["Outra", "y"]),
          resposta(3, 8, ["Z", "w"]),
        ],
      ).manipuladores,
    );
    expect(await screen.findByText("2 estudantes responderam.")).toBeVisible();
    expect(screen.getByText(/aparecem quando 3 ou mais estudantes responderem/)).toBeVisible();
    expect(screen.queryByText("Única")).not.toBeInTheDocument();
  });

  it("com 3 ou mais, as respostas por pergunta, sem identificar ninguém", async () => {
    abrirNaConta(
      `${DO_FUNCIONARIO}/1`,
      "funcionario",
      ...apiDoFuncionario(
        [PROVAS],
        [
          resposta(1, 701, ["Puxada", null]),
          resposta(2, 702, ["Leve", "Café"]),
          resposta(3, 703, ["Ok", ""]),
        ],
      ).manipuladores,
    );
    expect(await screen.findByText("3 estudantes responderam.")).toBeVisible();
    const primeira = screen.getByRole("region", { name: "Como foi a semana?" });
    expect(
      within(primeira)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
        .toSorted(),
    ).toEqual(["Leve", "Ok", "Puxada"]);
    const segunda = screen.getByRole("region", { name: "O que ajudaria?" });
    expect(
      within(segunda)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Café"]);
    expect(document.body.textContent).not.toMatch(/70[123]/);
  });

  it("exclui o formulário depois de confirmar", async () => {
    const api = apiDoFuncionario([PROVAS]);
    abrirNaConta(`${DO_FUNCIONARIO}/1`, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir o formulário?" });
    await userEvent.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await screen.findByText("Formulário excluído.")).toBeVisible();
    expect(api.excluidos).toEqual([1]);
    await waitFor(() => expect(screen.getByText("Nenhum formulário ainda.")).toBeVisible());
  });

  it("dois toques fazem uma chamada só", async () => {
    const api = apiDoFuncionario([], [], async () => {
      await delay(50);
      return HttpResponse.json({ id: 99, titulo: "T", perguntas: [] }, { status: 201 });
    });
    abrirNaConta(`${DO_FUNCIONARIO}/novo`, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText("Título"), "T");
    await usuario.type(screen.getByLabelText("Pergunta 1"), "P");
    await usuario.dblClick(screen.getByRole("button", { name: "Salvar formulário" }));
    expect(await screen.findByText("Formulário criado.")).toBeVisible();
    expect(api.corpos).toHaveLength(1);
  });
});
