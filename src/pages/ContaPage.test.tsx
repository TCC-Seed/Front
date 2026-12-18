import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, type HttpResponseResolver } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { chaveDosPendentes, gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { Notas } from "@/lib/registro/tipos";
import { CHAVE_DA_PISTA } from "@/lib/sessao/pista";
import { iesDoPerfil, PERFIL_DO_ESTUDANTE, perfilDe, servidor } from "@/test/servidor";

function nomeDaOpcao(item: HTMLElement) {
  const alvo = item.querySelector("a, button");
  if (alvo?.getAttribute("role") !== "switch") return alvo?.textContent;
  return document.getElementById(alvo.getAttribute("aria-labelledby") ?? "")?.textContent;
}

type Papel = "estudante" | "funcionario";

let chamadasDeSaida = 0;

function logoutResponde(resolver: HttpResponseResolver) {
  chamadasDeSaida = 0;
  servidor.use(
    http.post("/api-seed/auth/logout", (info) => {
      chamadasDeSaida += 1;
      return resolver(info);
    }),
  );
}

const CAMINHO_DO_REGISTRO = "/api-seed/estudante/formularios-base/respostas";

function abrirConta(
  papel: Papel = "estudante",
  { registroSemRede = false, iesFalha = false } = {},
) {
  servidor.use(
    perfilDe(papel, "maria.silva"),
    iesFalha ? http.get("/api-seed/IES/:id", () => HttpResponse.error()) : iesDoPerfil,
    ...(registroSemRede
      ? [
          http.get(CAMINHO_DO_REGISTRO, () => HttpResponse.error()),
          http.post(CAMINHO_DO_REGISTRO, () => HttpResponse.error()),
        ]
      : []),
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: ["/app/conta"] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

async function pedirParaSair() {
  const usuario = userEvent.setup();
  await usuario.click(await screen.findByRole("button", { name: "Sair" }));
  const dialogo = screen.getByRole("dialog", { name: "Sair da conta?" });
  return { usuario, dialogo };
}

afterEach(() => {
  vi.restoreAllMocks();
  onlineManager.setOnline(true);
});

describe("tela Minha conta", () => {
  it("fica dentro do app, sem o em construção, e oferece Sair", async () => {
    abrirConta("funcionario");
    const titulo = await screen.findByRole("heading", { level: 1, name: "Minha conta" });
    const principal = screen.getByRole("main");
    expect(principal).toContainElement(titulo);
    expect(within(principal).queryByText(/Em construção/)).not.toBeInTheDocument();
    expect(within(principal).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navegação do app" })).toBeInTheDocument();
  });

  it("mostra o nome, o papel e a IES no topo (RF-1)", async () => {
    abrirConta("estudante");
    expect(await screen.findByText("Ana Silva")).toBeInTheDocument();
    expect(await screen.findByText(/Faculdade do Cerrado/)).toBeInTheDocument();
    expect(screen.getByText(/Estudante/)).toBeInTheDocument();
  });

  it("mostra Funcionário para o funcionário (RF-1)", async () => {
    abrirConta("funcionario");
    expect(await screen.findByText("Bia Souza")).toBeInTheDocument();
    expect(screen.getByText(/Funcionário/)).toBeInTheDocument();
  });

  it("se a IES não carrega, mostra só o nome e o papel (RF-1)", async () => {
    abrirConta("estudante", { iesFalha: true });
    expect(await screen.findByText("Ana Silva")).toBeInTheDocument();
    expect(screen.getByText(/Estudante/)).toBeInTheDocument();
    expect(screen.queryByText(/Faculdade do Cerrado/)).not.toBeInTheDocument();
  });

  it("lista Meus dados, Trocar a senha, Sair e Excluir conta, nessa ordem (RF-2)", async () => {
    abrirConta("estudante");
    const lista = await screen.findByRole("list", { name: "Opções da conta" });
    const itens = within(lista).getAllByRole("listitem");
    expect(itens.map(nomeDaOpcao)).toEqual([
      "Meus dados",
      "Trocar a senha",
      "Lembrete diário por e-mail",
      "Sair",
      "Excluir conta",
    ]);
    expect(within(lista).getByRole("link", { name: "Meus dados" })).toHaveAttribute(
      "href",
      "/app/conta/dados",
    );
    expect(within(lista).getByRole("link", { name: "Trocar a senha" })).toHaveAttribute(
      "href",
      "/app/conta/senha",
    );
    const excluir = within(lista).getByRole("link", { name: "Excluir conta" });
    expect(excluir).toHaveAttribute("href", "/app/conta/excluir");
    expect(excluir).toHaveClass("text-red-700");
  });

  it("tocar em Meus dados abre a tela dos dados, com Voltar para a conta (RF-2)", async () => {
    const { roteador } = abrirConta("estudante");
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("link", { name: "Meus dados" }));
    expect(roteador.state.location.pathname).toBe("/app/conta/dados");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Meus dados" }),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("link", { name: "Voltar" }));
    expect(roteador.state.location.pathname).toBe("/app/conta");
  });

  it("o diálogo só aparece quando a pessoa pede para sair", async () => {
    abrirConta();
    await screen.findByRole("button", { name: "Sair" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("confirmação antes de sair (RF-15)", () => {
  it("pergunta com um diálogo próprio, nunca com window.confirm", async () => {
    const confirmar = vi.spyOn(window, "confirm");
    abrirConta();
    const { dialogo } = await pedirParaSair();
    expect(within(dialogo).getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    expect(confirmar).not.toHaveBeenCalled();
  });

  it("cancelar fecha o diálogo, continua logado e não chama a API", async () => {
    logoutResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(app.roteador.state.location.pathname).toBe("/app/conta");
    expect(localStorage.getItem(CHAVE_DA_PISTA)).not.toBeNull();
    expect(chamadasDeSaida).toBe(0);
  });
});

describe("sair (RF-15, RF-16)", () => {
  it("encerra no servidor, vai para a página inicial, apaga a pista e esvazia o cache", async () => {
    logoutResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
    expect(chamadasDeSaida).toBe(1);
    await waitFor(() => expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull());
    expect(app.clienteDeConsultas.getQueryCache().getAll()).toHaveLength(0);
  });

  it("depois de sair, voltar para uma tela do app pede login de novo", async () => {
    logoutResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
    await waitFor(() => expect(app.clienteDeConsultas.getQueryCache().getAll()).toHaveLength(0));

    servidor.use(http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })));
    await act(() => app.roteador.navigate("/app/estudante/registro"));
    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/entrar"));
  });

  it("mostra Saindo… com os botões desabilitados enquanto a chamada não volta", async () => {
    const { promise: liberar, resolve } = Promise.withResolvers<void>();
    logoutResponde(async () => {
      await liberar;
      return new HttpResponse(null, { status: 204 });
    });
    abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    expect(await within(dialogo).findByRole("button", { name: "Saindo…" })).toBeDisabled();
    expect(within(dialogo).getByRole("button", { name: "Cancelar" })).toBeDisabled();
    resolve();
  });

  it("dois cliques em Sair fazem uma chamada só", async () => {
    const { promise: liberar, resolve } = Promise.withResolvers<void>();
    logoutResponde(async () => {
      await liberar;
      return new HttpResponse(null, { status: 204 });
    });
    const app = abrirConta();
    const { dialogo } = await pedirParaSair();
    const confirmar = within(dialogo).getByRole("button", { name: "Sair" });
    act(() => {
      fireEvent.click(confirmar);
      fireEvent.click(confirmar);
    });
    resolve();

    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
    expect(chamadasDeSaida).toBe(1);
  });
});

describe("rota de saída ausente no servidor (RF-17)", () => {
  it.each([404, 405])(
    "com %i, continua logado e pede para tentar de novo, sem sair só neste aparelho",
    async (status) => {
      logoutResponde(() => new HttpResponse(null, { status }));
      const app = abrirConta();
      const { usuario, dialogo } = await pedirParaSair();
      await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

      expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
        "Não foi possível sair agora. Tente de novo.",
      );
      expect(app.roteador.state.location.pathname).toBe("/app/conta");
      expect(localStorage.getItem(CHAVE_DA_PISTA)).not.toBeNull();
    },
  );
});

describe("quando não dá para sair", () => {
  it("sem conexão, continua logado e pede para conectar", async () => {
    logoutResponde(() => HttpResponse.error());
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Conecte-se à internet para sair com segurança.",
    );
    expect(app.roteador.state.location.pathname).toBe("/app/conta");
    expect(localStorage.getItem(CHAVE_DA_PISTA)).not.toBeNull();
    expect(within(dialogo).getByRole("button", { name: "Sair" })).toBeEnabled();
  });

  it("com o aparelho sem rede, avisa na hora e não sai sozinho quando a conexão volta", async () => {
    logoutResponde(() => HttpResponse.error());
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    onlineManager.setOnline(false);
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Conecte-se à internet para sair com segurança.",
    );
    expect(within(dialogo).getByRole("button", { name: "Sair" })).toBeEnabled();

    onlineManager.setOnline(true);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(chamadasDeSaida).toBe(1);
    expect(app.roteador.state.location.pathname).toBe("/app/conta");
  });

  it("com o servidor fora do ar, continua logado e pede para tentar de novo", async () => {
    logoutResponde(() => new HttpResponse(null, { status: 503 }));
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Não foi possível sair agora. Tente de novo.",
    );
    expect(app.roteador.state.location.pathname).toBe("/app/conta");
  });

  it("ao cancelar depois do erro e pedir de novo, o aviso antigo some", async () => {
    logoutResponde(() => HttpResponse.error());
    abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));
    await within(dialogo).findByRole("alert");

    await usuario.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    await usuario.click(screen.getByRole("button", { name: "Sair" }));
    expect(
      within(screen.getByRole("dialog", { name: "Sair da conta?" })).queryByRole("alert"),
    ).not.toBeInTheDocument();
  });
});

describe("sair com registro aguardando envio (RF-18)", () => {
  const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 3])) as Notas;
  const AVISO_DO_PENDENTE =
    "Você tem um registro aguardando envio. Se sair agora, ele será apagado deste aparelho.";
  const TEXTO_DE_SEMPRE = "Para voltar ao Seed, você vai entrar de novo.";

  function guardarPendente(username: string) {
    gravarPendente(username, { data: "2026-12-07", notas, anotacao: "" });
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-07T15:00:00Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("avisa que o registro guardado será apagado", async () => {
    guardarPendente("maria.silva");
    abrirConta("estudante", { registroSemRede: true });
    const { dialogo } = await pedirParaSair();
    expect(within(dialogo).getByText(AVISO_DO_PENDENTE)).toBeInTheDocument();
    expect(within(dialogo).queryByText(TEXTO_DE_SEMPRE)).not.toBeInTheDocument();
  });

  it("sem registro guardado, mostra o texto de sempre", async () => {
    abrirConta();
    const { dialogo } = await pedirParaSair();
    expect(within(dialogo).getByText(TEXTO_DE_SEMPRE)).toBeInTheDocument();
  });

  it("confirmando a saída, o registro guardado sai do aparelho", async () => {
    guardarPendente("maria.silva");
    logoutResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirConta("estudante", { registroSemRede: true });
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
    await waitFor(() => expect(localStorage.getItem(chaveDosPendentes("maria.silva"))).toBeNull());
  });

  it("se a saída falhar, o registro guardado fica", async () => {
    guardarPendente("maria.silva");
    logoutResponde(() => HttpResponse.error());
    abrirConta("estudante", { registroSemRede: true });
    const { usuario, dialogo } = await pedirParaSair();
    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Conecte-se à internet para sair com segurança.",
    );
    expect(lerPendentes("maria.silva")).toHaveLength(1);
  });

  it("o registro guardado de outra conta não muda o texto nem é apagado", async () => {
    guardarPendente("bia");
    logoutResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirConta();
    const { usuario, dialogo } = await pedirParaSair();
    expect(within(dialogo).getByText(TEXTO_DE_SEMPRE)).toBeInTheDocument();

    await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
    expect(lerPendentes("bia")).toHaveLength(1);
  });
});

describe("lembrete diário por e-mail", () => {
  it("começa ligado, e o estudante desliga e religa", async () => {
    const pedidos: unknown[] = [];
    servidor.use(
      http.patch("/api-seed/estudante", async ({ request }) => {
        const corpo = (await request.json()) as { lembreteDiario: boolean };
        pedidos.push(corpo);
        return HttpResponse.json({
          ...PERFIL_DO_ESTUDANTE,
          username: "maria.silva",
          lembreteDiario: corpo.lembreteDiario,
        });
      }),
    );
    abrirConta("estudante");
    const usuario = userEvent.setup();
    const lista = await screen.findByRole("list", { name: "Opções da conta" });
    const chave = within(lista).getByRole("switch", { name: "Lembrete diário por e-mail" });
    await waitFor(() => expect(chave).toBeEnabled());
    expect(chave).toHaveAttribute("aria-checked", "true");
    await usuario.click(chave);
    await waitFor(() => expect(chave).toHaveAttribute("aria-checked", "false"));
    await waitFor(() => expect(chave).toBeEnabled());
    await usuario.click(chave);
    await waitFor(() => expect(chave).toHaveAttribute("aria-checked", "true"));
    expect(pedidos).toEqual([{ lembreteDiario: false }, { lembreteDiario: true }]);
  });

  it("se não salvar, volta ao que era e avisa", async () => {
    servidor.use(http.patch("/api-seed/estudante", () => new HttpResponse(null, { status: 500 })));
    abrirConta("estudante");
    const usuario = userEvent.setup();
    const chave = await screen.findByRole("switch", { name: "Lembrete diário por e-mail" });
    await waitFor(() => expect(chave).toBeEnabled());
    await usuario.click(chave);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível mudar agora. Tente de novo.",
    );
    expect(chave).toHaveAttribute("aria-checked", "true");
  });

  it("o funcionário não tem o lembrete", async () => {
    abrirConta("funcionario");
    const lista = await screen.findByRole("list", { name: "Opções da conta" });
    expect(within(lista).queryByRole("switch")).not.toBeInTheDocument();
  });
});
