import { act, render, screen, waitFor, within } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { Nota, Notas, RegistroDiario } from "@/lib/registro/tipos";
import { servidor } from "@/test/servidor";

const CAMINHO = "/api-seed/estudante/formularios-base/respostas";
const HOJE = "2026-12-07";

function notasCom(nota: Nota): Record<keyof Notas, Nota> {
  return Object.fromEntries(SECOES.map(({ campo }) => [campo, nota])) as Record<keyof Notas, Nota>;
}

function semNotaAlemDe(notas: Notas) {
  return { ...Object.fromEntries(SECOES.map(({ campo }) => [campo, null])), ...notas };
}

function registro(id: number, nota: Nota = 3, anotacao?: string): RegistroDiario {
  return { ...notasCom(nota), id, dataPreenchimento: HOJE, ...(anotacao ? { anotacao } : {}) };
}

type Chamada = { metodo: string; caminho: string; corpo: unknown };

function abrirRegistro({
  existentes = [] as RegistroDiario[],
  respostaDoGet,
  respostaDaGravacao,
}: {
  existentes?: RegistroDiario[];
  respostaDoGet?: () => Response | Promise<Response>;
  respostaDaGravacao?: () => Response | Promise<Response>;
} = {}) {
  const chamadas: Chamada[] = [];
  let pagina = existentes;
  servidor.use(
    http.get("/api-seed/estudante", () => HttpResponse.json({ username: "ana" })),
    http.get(CAMINHO, async ({ request }) => {
      chamadas.push({ metodo: "GET", caminho: new URL(request.url).pathname, corpo: null });
      if (respostaDoGet) return respostaDoGet();
      const dia = new URL(request.url).searchParams.get("dataInicio");
      const doDia = pagina.filter((item) => dia === null || item.dataPreenchimento === dia);
      return HttpResponse.json({ content: doDia, totalElements: doDia.length });
    }),
    http.post(CAMINHO, async ({ request }) => {
      const corpo = (await request.json()) as Record<string, unknown>;
      chamadas.push({ metodo: "POST", caminho: CAMINHO, corpo });
      if (respostaDaGravacao) return respostaDaGravacao();
      const criado = { ...corpo, id: 200 } as RegistroDiario;
      pagina = [criado];
      return HttpResponse.json(criado, { status: 201 });
    }),
    http.put(`${CAMINHO}/:id`, async ({ request, params }) => {
      const corpo = (await request.json()) as Record<string, unknown>;
      chamadas.push({ metodo: "PUT", caminho: new URL(request.url).pathname, corpo });
      if (respostaDaGravacao) return respostaDaGravacao();
      const atualizado = {
        ...corpo,
        id: Number(params.id),
        dataPreenchimento: HOJE,
      } as RegistroDiario;
      pagina = [atualizado];
      return HttpResponse.json(atualizado);
    }),
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, { initialEntries: ["/app/estudante/registro"] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return { app, chamadas, usuario: userEvent.setup({ delay: null }) };
}

function secao(rotulo: string) {
  return screen.getByRole("group", {
    name: (nome) => nome === rotulo || nome === `${rotulo} (obrigatória)`,
  });
}

async function darNotas(
  usuario: ReturnType<typeof userEvent.setup>,
  nota: "Muito ruim" | "Ruim" | "Regular" | "Bom" | "Muito bom",
  exceto: string[] = [],
) {
  for (const { rotulo } of SECOES) {
    if (exceto.includes(rotulo)) continue;
    await usuario.click(within(secao(rotulo)).getByRole("radio", { name: nota }));
  }
}

function gravacoes(chamadas: Chamada[]) {
  return chamadas.filter(({ metodo }) => metodo !== "GET");
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-07T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  onlineManager.setOnline(true);
});

function semConexao() {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  onlineManager.setOnline(false);
}

const TEMPO_DE_UMA_TELA_INTEIRA = 15_000;

const GUARDADO = "Sem conexão. Seu registro foi guardado e será enviado quando a internet voltar.";

describe("tela do registro diário", { timeout: TEMPO_DE_UMA_TELA_INTEIRA }, () => {
  it("abre na aba Registro com as seções e sem o em construção (RF-1, RF-2)", async () => {
    abrirRegistro();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Registro diário" }),
    ).toBeInTheDocument();
    expect(await screen.findAllByRole("group")).toHaveLength(15);
    expect(screen.queryByText(/Em construção/)).not.toBeInTheDocument();
  });

  it("o funcionário não fica na tela do estudante (RF-1)", async () => {
    servidor.use(
      http.get("/api-seed/funcionario", () => HttpResponse.json({ username: "rui" })),
      http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
    );
    const app = criarApp({
      criarRoteador: (rotas) =>
        createMemoryRouter(rotas, { initialEntries: ["/app/estudante/registro"] }),
      atrasoEntreTentativas: 0,
    });
    render(<AppMontado {...app} />);
    await waitFor(() =>
      expect(app.roteador.state.location.pathname).toBe("/app/funcionario/painel"),
    );
  });

  it("mostra que está carregando o registro de hoje (RF-10)", async () => {
    abrirRegistro({
      respostaDoGet: async () => {
        await delay("infinite");
        return HttpResponse.json({});
      },
    });
    expect(await screen.findByText("Carregando o registro de hoje…")).toBeInTheDocument();
  });

  it("se a consulta falhar, oferece tentar de novo (RF-10)", async () => {
    let falhar = true;
    const { chamadas, usuario } = abrirRegistro({
      respostaDoGet: () =>
        falhar
          ? HttpResponse.json({ status: 500 }, { status: 500 })
          : HttpResponse.json({ content: [], totalElements: 0 }),
    });
    expect(
      await screen.findByText("Não foi possível carregar o registro de hoje."),
    ).toBeInTheDocument();
    const antes = chamadas.length;
    falhar = false;
    await usuario.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findAllByRole("group")).toHaveLength(15);
    expect(chamadas.length).toBeGreaterThan(antes);
  });

  it("conta as seções respondidas (RF-4)", async () => {
    const { usuario } = abrirRegistro();
    expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
    await usuario.click(within(secao("Hidratação")).getByRole("radio", { name: "Bom" }));
    expect(screen.getByText("1 de 15 respondidas")).toBeInTheDocument();
  });

  it("sem o Bem-estar geral, não envia e leva até ele (RF-6)", async () => {
    const { chamadas, usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom", ["Bem-estar geral"]);

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(gravacoes(chamadas)).toEqual([]);
    expect(screen.getByRole("alert")).toHaveTextContent("Dê uma nota para o Bem-estar geral.");
    expect(
      within(secao("Bem-estar geral")).getByRole("radio", { name: "Muito ruim" }),
    ).toHaveFocus();
    expect(secao("Bem-estar geral")).toHaveAttribute("aria-invalid", "true");
    expect(secao("Hidratação")).not.toHaveAttribute("aria-invalid");
  });

  it("sem nenhuma nota, marca só o Bem-estar geral (RF-6)", async () => {
    const { usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(
      within(secao("Bem-estar geral")).getByRole("radio", { name: "Muito ruim" }),
    ).toHaveFocus();
    for (const { rotulo } of SECOES.slice(1)) {
      expect(secao(rotulo)).not.toHaveAttribute("aria-invalid");
    }
    await usuario.click(within(secao("Bem-estar geral")).getByRole("radio", { name: "Bom" }));
    expect(secao("Bem-estar geral")).not.toHaveAttribute("aria-invalid");
  });

  it("registra só com o Bem-estar geral; as outras vão sem nota (RF-6)", async () => {
    const { chamadas, usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await usuario.click(within(secao("Bem-estar geral")).getByRole("radio", { name: "Bom" }));

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
    expect(gravacoes(chamadas).map(({ corpo }) => corpo)).toEqual([
      { ...semNotaAlemDe({ secaoBemEstar: 4 }), dataPreenchimento: HOJE },
    ]);
  });

  it("Pular tira a nota da seção opcional e ela vai sem nota (RF-3)", async () => {
    const { chamadas, usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await usuario.click(within(secao("Bem-estar geral")).getByRole("radio", { name: "Bom" }));
    await usuario.click(
      within(secao("Relacionamento amoroso")).getByRole("radio", { name: "Ruim" }),
    );
    expect(screen.getByText("2 de 15 respondidas")).toBeInTheDocument();

    const pular = within(secao("Relacionamento amoroso")).getByRole("button", { name: "Pular" });
    await usuario.click(pular);

    expect(pular).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 de 15 respondidas")).toBeInTheDocument();
    expect(
      within(secao("Relacionamento amoroso")).getByRole("radio", { name: "Ruim" }),
    ).not.toBeChecked();
    expect(within(secao("Bem-estar geral")).queryByRole("button", { name: "Pular" })).toBeNull();

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));
    expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
    expect(gravacoes(chamadas)[0]?.corpo).toMatchObject({ secaoBemEstar: 4, secaoAmoroso: null });
  });

  it("tocar de novo na carinha marcada desmarca a seção (RF-3)", async () => {
    const { usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    const bom = within(secao("Bem-estar geral")).getByRole("radio", { name: "Bom" });

    await usuario.click(bom);
    expect(bom).toBeChecked();
    expect(screen.getByText("1 de 15 respondidas")).toBeInTheDocument();

    await usuario.click(bom);
    expect(bom).not.toBeChecked();
    expect(screen.getByText("0 de 15 respondidas")).toBeInTheDocument();
    for (const carinha of within(secao("Bem-estar geral")).getAllByTestId("carinha")) {
      expect(carinha).not.toHaveClass("opacity-50");
    }
  });

  it("o registro com seções sem nota reabre com elas puladas (RF-8)", async () => {
    const existente = {
      ...semNotaAlemDe({ secaoBemEstar: 5, secaoSono: 2 }),
      id: 140,
      dataPreenchimento: HOJE,
    } as RegistroDiario;
    abrirRegistro({ existentes: [existente] });

    expect(await screen.findByText("2 de 15 respondidas")).toBeInTheDocument();
    expect(
      within(secao("Lazer e recreação")).getByRole("button", { name: "Pular" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(within(secao("Sono e descanso")).getByRole("button", { name: "Pular" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(within(secao("Sono e descanso")).getByRole("radio", { name: "Ruim" })).toBeChecked();
  });

  it("registra o dia com a data de hoje em Brasília (RF-7)", async () => {
    const { chamadas, usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom");
    await usuario.type(screen.getByRole("textbox", { name: "Anotação (opcional)" }), "Dia bom");

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toEqual([
      {
        metodo: "POST",
        caminho: CAMINHO,
        corpo: { ...notasCom(4), anotacao: "Dia bom", dataPreenchimento: HOJE },
      },
    ]);
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeInTheDocument();
  });

  it("abre o registro que já existe e salva as alterações nele (RF-8)", async () => {
    const { chamadas, usuario } = abrirRegistro({ existentes: [registro(130, 2, "Cansada")] });
    expect(await screen.findByText("15 de 15 respondidas")).toBeInTheDocument();
    expect(within(secao("Sono e descanso")).getByRole("radio", { name: "Ruim" })).toBeChecked();
    expect(screen.getByRole("textbox", { name: "Anotação (opcional)" })).toHaveValue("Cansada");

    await usuario.click(within(secao("Sono e descanso")).getByRole("radio", { name: "Muito bom" }));
    await usuario.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
    const gravadas = gravacoes(chamadas);
    expect(gravadas.map(({ metodo, caminho }) => `${metodo} ${caminho}`)).toEqual([
      `PUT ${CAMINHO}/130`,
    ]);
    expect(gravadas[0]?.corpo).toMatchObject({ secaoSono: 5, secaoAcess: 2, anotacao: "Cansada" });
  });

  it("enquanto salva, o botão espera e um segundo toque não envia de novo (RF-9)", async () => {
    let liberar: (() => void) | undefined;
    const { chamadas, usuario } = abrirRegistro({
      respostaDaGravacao: async () => {
        await new Promise<void>((resolver) => {
          liberar = resolver;
        });
        return HttpResponse.json({ ...registro(200), dataPreenchimento: HOJE }, { status: 201 });
      },
    });
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Regular");

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));
    const botao = await screen.findByRole("button", { name: "Salvando…" });
    expect(botao).toBeDisabled();
    await usuario.click(botao);

    expect(gravacoes(chamadas)).toHaveLength(1);
    await act(async () => liberar?.());
    expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
  });

  it("erro do servidor ao salvar mantém tudo na tela (RF-19)", async () => {
    const { usuario } = abrirRegistro({
      respostaDaGravacao: () => HttpResponse.json({ status: 500 }, { status: 500 }),
    });
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom");
    await usuario.type(screen.getByRole("textbox", { name: "Anotação (opcional)" }), "Texto");

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar o registro agora. Tente de novo.",
    );
    expect(screen.getByText("15 de 15 respondidas")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Anotação (opcional)" })).toHaveValue("Texto");
  });

  it("erro de campo aparece traduzido (RF-19)", async () => {
    const { usuario } = abrirRegistro({
      respostaDaGravacao: () =>
        HttpResponse.json(
          { status: 400, errors: { anotacao: "size must be between 0 and 5000" } },
          { status: 400 },
        ),
    });
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom");

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Tamanho inválido.");
  });

  it("uma consulta que chega depois não apaga o que o estudante tocou (RF-8)", async () => {
    const { app, usuario } = abrirRegistro({ existentes: [registro(130, 3)] });
    await screen.findByText("15 de 15 respondidas");
    await usuario.click(
      within(secao("Lazer e recreação")).getByRole("radio", { name: "Muito bom" }),
    );

    await act(() => app.clienteDeConsultas.invalidateQueries({ queryKey: ["registro-diario"] }));

    expect(
      within(secao("Lazer e recreação")).getByRole("radio", { name: "Muito bom" }),
    ).toBeChecked();
  });
});

describe("registro sem conexão", { timeout: TEMPO_DE_UMA_TELA_INTEIRA }, () => {
  it("guarda no aparelho quando a rede cai ao registrar (RF-11)", async () => {
    const { usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom");
    servidor.use(
      http.get(CAMINHO, () => HttpResponse.error()),
      http.post(CAMINHO, () => HttpResponse.error()),
    );

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByText(GUARDADO)).toBeInTheDocument();
    expect(screen.getByText("Aguardando envio")).toBeInTheDocument();
    expect(lerPendentes("ana")).toEqual([{ data: HOJE, notas: notasCom(4), anotacao: "" }]);
  });

  it("se o aparelho não deixa guardar, avisa que não salvou (RF-11, RF-19)", async () => {
    const { usuario } = abrirRegistro();
    await screen.findByText("0 de 15 respondidas");
    await darNotas(usuario, "Bom");
    servidor.use(http.get(CAMINHO, () => HttpResponse.error()));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("cheio", "QuotaExceededError");
    });

    await usuario.click(screen.getByRole("button", { name: "Registrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar o registro agora. Tente de novo.",
    );
    expect(screen.queryByText("Aguardando envio")).not.toBeInTheDocument();
  });

  it("abre sem conexão com o formulário vazio, sem ficar carregando (RF-15)", async () => {
    semConexao();
    abrirRegistro();
    expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
    expect(screen.queryByText("Carregando o registro de hoje…")).not.toBeInTheDocument();
    expect(screen.queryByText("Aguardando envio")).not.toBeInTheDocument();
  });

  it("abre sem conexão com o pendente de hoje (RF-15)", async () => {
    gravarPendente("ana", { data: HOJE, notas: notasCom(2), anotacao: "Guardado" });
    semConexao();
    abrirRegistro();
    expect(await screen.findByText("15 de 15 respondidas")).toBeInTheDocument();
    expect(within(secao("Sono e descanso")).getByRole("radio", { name: "Ruim" })).toBeChecked();
    expect(screen.getByRole("textbox", { name: "Anotação (opcional)" })).toHaveValue("Guardado");
    expect(screen.getByText("Aguardando envio")).toBeInTheDocument();
  });

  it("o pendente de hoje vem antes do registro da API", async () => {
    gravarPendente("ana", { data: HOJE, notas: notasCom(5), anotacao: "" });
    abrirRegistro({
      existentes: [registro(130, 1)],
      respostaDaGravacao: () => HttpResponse.json({ status: 500 }, { status: 500 }),
    });
    await screen.findByText("15 de 15 respondidas");
    expect(
      within(secao("Sono e descanso")).getByRole("radio", { name: "Muito bom" }),
    ).toBeChecked();
  });

  it("editar sem conexão o dia que já está pendente substitui o pendente (RF-14)", async () => {
    gravarPendente("ana", { data: HOJE, notas: notasCom(2), anotacao: "" });
    semConexao();
    const { usuario } = abrirRegistro({
      respostaDoGet: () => HttpResponse.error(),
      respostaDaGravacao: () => HttpResponse.error(),
    });
    await screen.findByText("15 de 15 respondidas");

    await usuario.click(within(secao("Sono e descanso")).getByRole("radio", { name: "Muito bom" }));
    await usuario.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByText(GUARDADO)).toBeInTheDocument();
    const pendentes = lerPendentes("ana");
    expect(pendentes).toHaveLength(1);
    expect(pendentes[0]?.notas.secaoSono).toBe(5);
  });

  it("com pendente de outro dia, abre o formulário de hoje sem dizer que ele será enviado", async () => {
    gravarPendente("ana", { data: "2026-12-06", notas: notasCom(2), anotacao: "" });
    abrirRegistro();
    expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
    expect(screen.queryByText(/aguardando envio/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Aguardando envio")).not.toBeInTheDocument();
  });

  it("envia o pendente do dia ao abrir com conexão e tira o selo", async () => {
    gravarPendente("ana", { data: HOJE, notas: notasCom(3), anotacao: "" });
    const { chamadas } = abrirRegistro();

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(lerPendentes("ana")).toEqual([]);
    expect(screen.queryByText("Aguardando envio")).not.toBeInTheDocument();
    expect(gravacoes(chamadas)).toEqual([
      {
        metodo: "POST",
        caminho: CAMINHO,
        corpo: { ...notasCom(3), dataPreenchimento: HOJE },
      },
    ]);
  });
});

function mudarVisibilidade(estado: DocumentVisibilityState) {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(estado);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

describe(
  "virada do dia com a tela aberta (decisão S2)",
  { timeout: TEMPO_DE_UMA_TELA_INTEIRA },
  () => {
    const DEPOIS_DA_MEIA_NOITE = new Date("2026-12-08T03:01:00Z");
    const AVISO = "O dia virou. O registro de 07/12 não foi enviado.";

    it("registrar depois da meia-noite não envia e abre o dia novo com o aviso", async () => {
      const { chamadas, usuario } = abrirRegistro();
      await screen.findByText("0 de 15 respondidas");
      await darNotas(usuario, "Bom");

      vi.setSystemTime(DEPOIS_DA_MEIA_NOITE);
      await usuario.click(screen.getByRole("button", { name: "Registrar" }));

      expect(await screen.findByText(AVISO)).toBeInTheDocument();
      expect(await screen.findByText("Como você está hoje, 08/12?")).toBeInTheDocument();
      expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
      expect(gravacoes(chamadas)).toEqual([]);
      expect(lerPendentes("ana")).toEqual([]);
    });

    it("editar o registro de ontem depois da meia-noite não altera nada", async () => {
      const { chamadas, usuario } = abrirRegistro({ existentes: [registro(130, 2)] });
      await screen.findByText("15 de 15 respondidas");
      await usuario.click(
        within(secao("Sono e descanso")).getByRole("radio", { name: "Muito bom" }),
      );

      vi.setSystemTime(DEPOIS_DA_MEIA_NOITE);
      await usuario.click(screen.getByRole("button", { name: "Salvar alterações" }));

      expect(await screen.findByText(AVISO)).toBeInTheDocument();
      expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Registrar" })).toBeInTheDocument();
      expect(gravacoes(chamadas)).toEqual([]);
    });

    it("ao voltar para a tela no dia seguinte, troca o dia e avisa do que não foi enviado", async () => {
      const { chamadas, usuario } = abrirRegistro();
      await screen.findByText("0 de 15 respondidas");
      await usuario.click(within(secao("Autoconhecimento")).getByRole("radio", { name: "Bom" }));

      vi.setSystemTime(DEPOIS_DA_MEIA_NOITE);
      mudarVisibilidade("visible");

      expect(await screen.findByText(AVISO)).toBeInTheDocument();
      expect(await screen.findByText("Como você está hoje, 08/12?")).toBeInTheDocument();
      expect(gravacoes(chamadas)).toEqual([]);
    });

    it("ao voltar para a tela sem nada por enviar, troca o dia sem aviso", async () => {
      abrirRegistro({ existentes: [registro(130, 2)] });
      await screen.findByText("15 de 15 respondidas");

      vi.setSystemTime(DEPOIS_DA_MEIA_NOITE);
      mudarVisibilidade("visible");

      expect(await screen.findByText("Como você está hoje, 08/12?")).toBeInTheDocument();
      expect(await screen.findByText("0 de 15 respondidas")).toBeInTheDocument();
      expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
    });

    it("às 23h59 do mesmo dia, registra normalmente", async () => {
      const { chamadas, usuario } = abrirRegistro();
      await screen.findByText("0 de 15 respondidas");
      await darNotas(usuario, "Bom");

      vi.setSystemTime(new Date("2026-12-08T02:59:00Z"));
      await usuario.click(screen.getByRole("button", { name: "Registrar" }));

      expect(await screen.findByText("Registro de hoje salvo")).toBeInTheDocument();
      expect(gravacoes(chamadas)).toEqual([
        {
          metodo: "POST",
          caminho: CAMINHO,
          corpo: { ...notasCom(4), dataPreenchimento: HOJE },
        },
      ]);
    });
  },
);
