import { fireEvent, screen, waitFor, within } from "@testing-library/react";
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

function apiDoEstudante(
  lista: ResumoDoFormulario[],
  minhas: RespostaDoFormulario[] = [],
  formulario: FormularioPersonalizado = PROVAS,
) {
  const corpos: Array<{ metodo: string; url: string; corpo: unknown }> = [];
  const manipuladores = [
    http.get(API_ESTUDANTE, () => HttpResponse.json(lista)),
    http.get(`${API_ESTUDANTE}/:id`, ({ params }) =>
      Number(params.id) === formulario.id
        ? HttpResponse.json(formulario)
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
  const guardadas = [...respostas];
  const corpos: Array<{ metodo: string; corpo: unknown }> = [];
  const excluidos: number[] = [];
  const manipuladores = [
    http.get(API_FUNCIONARIO, () =>
      HttpResponse.json(
        pagina(
          lista.map(({ id, titulo, perguntas, prazo, encerradoEm, aceitaRespostas }) => ({
            id,
            titulo,
            quantidadePerguntas: perguntas.length,
            statusResposta: "nao_respondido",
            prazo,
            encerradoEm,
            aceitaRespostas,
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
        respostas: { ...pagina(guardadas.slice(0, tamanho)), totalElements: guardadas.length },
      });
    }),
    http.delete(`${API_FUNCIONARIO}/:id/respostas`, () => {
      corpos.push({ metodo: "APAGAR_RESPOSTAS", corpo: null });
      guardadas.splice(0, guardadas.length);
      return new HttpResponse(null, { status: 204 });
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
    http.post(`${API_FUNCIONARIO}/:id/encerrar`, ({ params }) => {
      const posicao = lista.findIndex(({ id }) => id === Number(params.id));
      const atual = lista[posicao];
      if (!atual) return new HttpResponse(null, { status: 404 });
      corpos.push({ metodo: "ENCERRAR", corpo: null });
      const encerrado = { ...atual, encerradoEm: "2026-12-13T14:54:01", aceitaRespostas: false };
      lista[posicao] = encerrado;
      return HttpResponse.json(encerrado);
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
  it("a FAQ continua no próprio endereço e volta ao registro", async () => {
    abrirNaConta("/app/estudante/faq", "estudante", ...apiDoEstudante([]).manipuladores);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Perguntas frequentes" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/app/estudante/registro",
    );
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

  it("a estudante não exclui a própria resposta", async () => {
    const api = apiDoEstudante(
      [resumo(1, "Semana de provas", "preenchido")],
      [resposta(8, 7, ["A", "B"])],
    );
    abrirNaConta(`${DO_ESTUDANTE}/1`, "estudante", ...api.manipuladores);
    expect(await screen.findByRole("button", { name: "Salvar" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /Excluir/ })).not.toBeInTheDocument();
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
          perguntas: [
            { enunciado: "Como foi a semana?", tipo: "TEXTO" },
            { enunciado: "O que ajudaria?", tipo: "TEXTO" },
          ],
          prazo: null,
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

  it("sem respostas, as perguntas continuam editáveis", async () => {
    const api = apiDoFuncionario([PROVAS]);
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    expect(await screen.findByLabelText("Pergunta 1")).toHaveValue("Como foi a semana?");
    expect(
      screen.getByText("As perguntas podem mudar até o primeiro estudante responder."),
    ).toBeVisible();
    await userEvent.clear(screen.getByLabelText("Pergunta 2"));
    await userEvent.type(screen.getByLabelText("Pergunta 2"), "Dormiu bem?");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Formulário atualizado.")).toBeVisible();
    expect(api.corpos).toEqual([
      {
        metodo: "PUT",
        corpo: {
          titulo: "Semana de provas",
          perguntas: [
            { enunciado: "Como foi a semana?", tipo: "TEXTO" },
            { enunciado: "Dormiu bem?", tipo: "TEXTO" },
          ],
          prazo: null,
        },
      },
    ]);
  });

  it("com respostas, as perguntas ficam travadas e só o título muda", async () => {
    const api = apiDoFuncionario([PROVAS], [resposta(1, 7, ["Boa", "Dormir"])]);
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    expect(
      await screen.findByText(/Este formulário já tem respostas, por isso as perguntas não mudam/),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Ir para as respostas" })).toHaveAttribute(
      "href",
      `${DO_FUNCIONARIO}/1`,
    );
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
          perguntas: [
            { enunciado: "Como foi a semana?", tipo: "TEXTO" },
            { enunciado: "O que ajudaria?", tipo: "TEXTO" },
          ],
          prazo: null,
        },
      },
    ]);
  });

  it("o novo formulário avisa até quando as perguntas podem mudar", async () => {
    abrirNaConta(`${DO_FUNCIONARIO}/novo`, "funcionario", ...apiDoFuncionario([]).manipuladores);
    expect(
      await screen.findByText("As perguntas podem mudar até o primeiro estudante responder."),
    ).toBeVisible();
  });

  it("apaga as respostas depois de confirmar, e as perguntas voltam a mudar", async () => {
    const api = apiDoFuncionario(
      [PROVAS],
      [resposta(1, 7, ["A", "x"]), resposta(2, 8, ["B", "y"]), resposta(3, 9, ["C", "z"])],
    );
    abrirNaConta(`${DO_FUNCIONARIO}/1`, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("button", { name: "Apagar as respostas" }));
    const dialogo = screen.getByRole("dialog", { name: "Apagar as respostas?" });
    expect(within(dialogo).getByText(/Não dá para desfazer/)).toBeVisible();
    await usuario.click(within(dialogo).getByRole("button", { name: "Apagar" }));
    expect(
      await screen.findByText("Respostas apagadas. Agora as perguntas podem mudar."),
    ).toBeVisible();
    expect(await screen.findByText("Nenhum estudante respondeu ainda.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Apagar as respostas" })).not.toBeInTheDocument();
    expect(api.corpos).toEqual([{ metodo: "APAGAR_RESPOSTAS", corpo: null }]);
    await usuario.click(screen.getByRole("link", { name: "Editar" }));
    expect(await screen.findByLabelText("Pergunta 1")).toBeInTheDocument();
  });

  it("sem respostas, não oferece apagar", async () => {
    abrirNaConta(`${DO_FUNCIONARIO}/1`, "funcionario", ...apiDoFuncionario([PROVAS]).manipuladores);
    expect(await screen.findByText("Nenhum estudante respondeu ainda.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Apagar as respostas" })).not.toBeInTheDocument();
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

describe("prazo e encerramento do formulário (ajuste de 13/12)", () => {
  const COM_PRAZO = { ...PROVAS, prazo: "2099-12-31", encerradoEm: null, aceitaRespostas: true };
  const ENCERRADO = {
    ...PROVAS,
    prazo: null,
    encerradoEm: "2026-12-13T14:54:01",
    aceitaRespostas: false,
  };

  it("cria com prazo e recusa data passada sem chamar a API", async () => {
    const api = apiDoFuncionario([]);
    abrirNaConta(`${DO_FUNCIONARIO}/novo`, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText("Título"), "Provas");
    await usuario.type(screen.getByLabelText("Pergunta 1"), "Como foi?");
    const prazo = screen.getByLabelText("Aceita respostas até (opcional)");
    fireEvent.change(prazo, { target: { value: "2020-01-01" } });
    await usuario.click(screen.getByRole("button", { name: "Salvar formulário" }));
    expect(await screen.findByText("Escolha hoje ou uma data futura.")).toBeVisible();
    expect(api.corpos).toEqual([]);

    fireEvent.change(prazo, { target: { value: "2099-12-31" } });
    expect(screen.queryByText("Escolha hoje ou uma data futura.")).not.toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Salvar formulário" }));
    expect(await screen.findByText("Formulário criado.")).toBeVisible();
    expect(api.corpos).toEqual([
      {
        metodo: "POST",
        corpo: {
          titulo: "Provas",
          perguntas: [{ enunciado: "Como foi?", tipo: "TEXTO" }],
          prazo: "2099-12-31",
        },
      },
    ]);
  });

  it("limpa o prazo já salvo", async () => {
    const api = apiDoFuncionario([COM_PRAZO]);
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    expect(await screen.findByLabelText("Aceita respostas até (opcional)")).toHaveValue(
      "2099-12-31",
    );
    await userEvent.click(screen.getByRole("button", { name: "Limpar o prazo" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Formulário atualizado.")).toBeVisible();
    expect(api.corpos).toEqual([
      expect.objectContaining({ metodo: "PUT", corpo: expect.objectContaining({ prazo: null }) }),
    ]);
  });

  it("a lista do funcionário mostra o prazo e o encerrado", async () => {
    abrirNaConta(
      DO_FUNCIONARIO,
      "funcionario",
      ...apiDoFuncionario([COM_PRAZO, { ...ENCERRADO, id: 2, titulo: "Fechado" }]).manipuladores,
    );
    expect(await screen.findByText("Aceita respostas até 31/12")).toBeVisible();
    expect(screen.getByText("Encerrado em 13/12")).toBeVisible();
  });

  it("encerra depois de confirmar e o botão some", async () => {
    const api = apiDoFuncionario([COM_PRAZO]);
    abrirNaConta(`${DO_FUNCIONARIO}/1`, "funcionario", ...api.manipuladores);
    expect(await screen.findByText("Aceita respostas até 31/12")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Encerrar agora" }));
    const dialogo = screen.getByRole("dialog", { name: "Encerrar o formulário?" });
    expect(dialogo).toHaveTextContent("Não dá para desfazer.");
    await userEvent.click(within(dialogo).getByRole("button", { name: "Encerrar" }));
    expect(
      await screen.findByText("Encerrado em 13/12. Os estudantes não respondem mais."),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Encerrar agora" })).not.toBeInTheDocument();
    expect(api.corpos).toEqual([{ metodo: "ENCERRAR", corpo: null }]);
  });

  it("encerrado, a estudante vê as respostas mas não envia", async () => {
    const api = apiDoEstudante(
      [{ ...resumo(1, "Semana de provas", "incompleto"), aceitaRespostas: false }],
      [resposta(8, 7, ["Cansativa", null])],
      ENCERRADO,
    );
    abrirNaConta(DO_ESTUDANTE, "estudante", ...api.manipuladores);
    expect(await titulosDaLista()).toEqual(["Semana de provas2 perguntasEncerrado"]);
    await userEvent.click(screen.getByRole("link", { name: /Semana de provas/ }));
    expect(await screen.findByText("Este formulário não aceita mais respostas.")).toBeVisible();
    expect(screen.getByLabelText("Como foi a semana?")).toHaveValue("Cansativa");
    expect(screen.getByLabelText("Como foi a semana?")).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: /Enviar|Salvar/ })).not.toBeInTheDocument();
  });

  it("se fechar enquanto a estudante escreve, avisa", async () => {
    const api = apiDoEstudante([resumo(1, "Semana de provas", "nao_respondido")]);
    abrirNaConta(
      `${DO_ESTUDANTE}/1`,
      "estudante",
      http.post(`${API_ESTUDANTE}/:id/respostas`, () =>
        HttpResponse.json({ status: 409 }, { status: 409 }),
      ),
      ...api.manipuladores,
    );
    await userEvent.type(await screen.findByLabelText("Como foi a semana?"), "Puxada");
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O formulário não aceita mais respostas.",
    );
  });
});

describe("pergunta de escala de 1 a 5 (ajuste de 16/12)", () => {
  const COM_ESCALA: FormularioPersonalizado = {
    ...PROVAS,
    perguntas: [
      { id: 10, enunciado: "Como foi a semana?", tipo: "ESCALA" },
      { id: 11, enunciado: "O que ajudaria?", tipo: "TEXTO" },
    ],
  };

  it("o funcionário escolhe a escala numa pergunta e o tipo vai no pedido", async () => {
    const api = apiDoFuncionario([]);
    abrirNaConta(`${DO_FUNCIONARIO}/novo`, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText("Título"), "Semana de provas");
    await usuario.type(screen.getByLabelText("Pergunta 1"), "Como foi a semana?");
    const tipos = screen.getByRole("group", { name: "Tipo de resposta da pergunta 1" });
    expect(within(tipos).getByRole("radio", { name: "Texto livre" })).toBeChecked();
    await usuario.click(within(tipos).getByRole("radio", { name: "Escala de 1 a 5" }));
    expect(screen.getByText(/responde com as carinhas, de 1 \(Muito ruim\)/)).toBeVisible();
    await usuario.click(screen.getByRole("button", { name: "Adicionar pergunta" }));
    await usuario.type(screen.getByLabelText("Pergunta 2"), "O que ajudaria?");
    await usuario.click(screen.getByRole("button", { name: "Salvar formulário" }));

    expect(await screen.findByText("Formulário criado.")).toBeVisible();
    expect(api.corpos).toEqual([
      {
        metodo: "POST",
        corpo: {
          titulo: "Semana de provas",
          perguntas: [
            { enunciado: "Como foi a semana?", tipo: "ESCALA" },
            { enunciado: "O que ajudaria?", tipo: "TEXTO" },
          ],
          prazo: null,
        },
      },
    ]);
  });

  it("na edição, a escala aparece travada e volta no pedido", async () => {
    const api = apiDoFuncionario([COM_ESCALA], [resposta(1, 7, ["4", "x"])]);
    abrirNaConta(`${DO_FUNCIONARIO}/1/editar`, "funcionario", ...api.manipuladores);
    const lista = await screen.findByRole("list", { name: "Perguntas do formulário" });
    expect(
      within(lista)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Como foi a semana? (escala de 1 a 5)", "O que ajudaria?"]);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Formulário atualizado.")).toBeVisible();
    expect(api.corpos[0]?.corpo).toMatchObject({
      perguntas: [
        { enunciado: "Como foi a semana?", tipo: "ESCALA" },
        { enunciado: "O que ajudaria?", tipo: "TEXTO" },
      ],
    });
  });

  it("a estudante responde com as carinhas, e tocar de novo desmarca", async () => {
    const api = apiDoEstudante([resumo(1, "Semana de provas", "nao_respondido")], [], COM_ESCALA);
    abrirNaConta(`${DO_ESTUDANTE}/1`, "estudante", ...api.manipuladores);
    const escala = await screen.findByRole("group", { name: "Como foi a semana?" });
    const bom = within(escala).getByRole("radio", { name: "4, Bom" });
    await userEvent.click(bom);
    expect(bom).toBeChecked();
    await userEvent.click(bom);
    expect(bom).not.toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Responda ao menos uma pergunta.");
    await userEvent.click(within(escala).getByRole("radio", { name: "5, Muito bom" }));
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("Resposta enviada.")).toBeVisible();
    expect(api.corpos[0]?.corpo).toEqual({ respostas: [{ idPergunta: 10, resposta: "5" }] });
  });

  it("já respondida, abre com a carinha marcada; encerrado, não deixa trocar", async () => {
    const api = apiDoEstudante(
      [{ ...resumo(1, "Semana de provas", "incompleto"), aceitaRespostas: false }],
      [resposta(8, 7, ["3", null])],
      { ...COM_ESCALA, aceitaRespostas: false, encerradoEm: "2026-12-13T14:54:01" },
    );
    abrirNaConta(`${DO_ESTUDANTE}/1`, "estudante", ...api.manipuladores);
    const escala = await screen.findByRole("group", { name: "Como foi a semana?" });
    expect(within(escala).getByRole("radio", { name: "3, Regular" })).toBeChecked();
    for (const carinha of within(escala).getAllByRole("radio")) expect(carinha).toBeDisabled();
  });

  it("o funcionário vê a média e quantos marcaram cada carinha", async () => {
    abrirNaConta(
      `${DO_FUNCIONARIO}/1`,
      "funcionario",
      ...apiDoFuncionario(
        [COM_ESCALA],
        [
          resposta(1, 701, ["4", "Café"]),
          resposta(2, 702, ["5", null]),
          resposta(3, 703, ["4", ""]),
          resposta(4, 704, [null, "Dormir"]),
        ],
      ).manipuladores,
    );
    expect(await screen.findByText("4 estudantes responderam.")).toBeVisible();
    const escala = screen.getByRole("region", { name: "Como foi a semana?" });
    expect(within(escala).getByText("4,3")).toBeVisible();
    expect(within(escala).getByText(/de 5 · Bom/)).toBeVisible();
    expect(within(escala).getByText("3 estudantes responderam")).toBeVisible();
    const linhas = within(escala)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(linhas).toEqual(["Muito bom1", "Bom2", "Regular0", "Ruim0", "Muito ruim0"]);
    const texto = screen.getByRole("region", { name: "O que ajudaria?" });
    expect(
      within(texto)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
        .toSorted(),
    ).toEqual(["Café", "Dormir"]);
  });
});
