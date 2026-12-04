import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, type HttpResponseResolver } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { CHAVE_DA_PISTA } from "@/lib/sessao/pista";
import { servidor } from "@/test/servidor";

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

function abrirConta(papel: Papel = "estudante") {
  servidor.use(
    http.get(`/api-seed/${papel}`, () => HttpResponse.json({ username: "maria.silva" })),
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
  it("fica dentro do app, avisa que está em construção e oferece Sair", async () => {
    abrirConta("funcionario");
    const titulo = await screen.findByRole("heading", { level: 1, name: "Minha conta" });
    const principal = screen.getByRole("main");
    expect(principal).toContainElement(titulo);
    expect(within(principal).getByText(/US3\/US4\/US13/)).toBeInTheDocument();
    expect(within(principal).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navegação do app" })).toBeInTheDocument();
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
    "com %i, sai neste aparelho e avisa no console sem dado pessoal",
    async (status) => {
      const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      logoutResponde(() => new HttpResponse(null, { status }));
      const app = abrirConta();
      const { usuario, dialogo } = await pedirParaSair();
      await usuario.click(within(dialogo).getByRole("button", { name: "Sair" }));

      await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/"));
      await waitFor(() => expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull());
      expect(aviso).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(aviso.mock.calls)).not.toMatch(/maria/);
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
