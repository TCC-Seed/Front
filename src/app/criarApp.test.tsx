import { onlineManager } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ErroApi } from "@/lib/api/erros";
import { CHAVE_DA_PISTA } from "@/lib/sessao/pista";
import { servidor } from "@/test/servidor";
import AppMontado, { criarApp } from "./criarApp";

const estudante = { id: 1, email: "ana@ies.br", username: "ana", tipo: "ESTUDANTE", nome: "Ana" };
const funcionario = {
  id: 2,
  email: "rui@ies.br",
  username: "rui",
  nome: "Rui",
  formacao: "Psi",
  iesId: 1,
};

function sessaoDe(quem: "estudante" | "funcionario" | null) {
  servidor.use(
    http.get("/api-seed/estudante", () =>
      quem === "estudante" ? HttpResponse.json(estudante) : new HttpResponse(null, { status: 401 }),
    ),
    http.get("/api-seed/funcionario", () =>
      quem === "funcionario"
        ? HttpResponse.json(funcionario)
        : new HttpResponse(null, { status: 401 }),
    ),
  );
}

function pista(tipo: "ESTUDANTE" | "FUNCIONARIO", username = "x") {
  localStorage.setItem(CHAVE_DA_PISTA, JSON.stringify({ tipo, username }));
}

function abrir(endereco: string) {
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  const local = () => app.roteador.state.location;
  const endereco_atual = () => local().pathname + local().search;
  return { ...app, endereco_atual };
}

async function falharUmaChamada(app: ReturnType<typeof abrir>, status: number) {
  await act(() =>
    app.clienteDeConsultas
      .fetchQuery({
        queryKey: ["chamada", status],
        queryFn: () => Promise.reject(new ErroApi(status)),
      })
      .catch(() => undefined),
  );
}

afterEach(() => {
  onlineManager.setOnline(true);
});

describe("descoberta da sessão ao abrir (RF-10)", () => {
  it("com pista e sessão válida, abre a tela sem pedir login", async () => {
    pista("ESTUDANTE");
    sessaoDe("estudante");
    abrir("/app/estudante/registro");
    expect(await screen.findByRole("heading", { name: "Registro diário" })).toBeInTheDocument();
  });

  it("sem pista, descobre o funcionário e abre o painel pelo /app (RF-2)", async () => {
    sessaoDe("funcionario");
    const app = abrir("/app");
    await waitFor(() => expect(app.endereco_atual()).toBe("/app/funcionario/painel"));
    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
  });

  it("pista vencida leva ao login e apaga a pista", async () => {
    pista("ESTUDANTE");
    sessaoDe(null);
    const app = abrir("/app/estudante/feed");
    await waitFor(() =>
      expect(app.endereco_atual()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Ffeed"),
    );
    expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull();
  });

  it("guarda no aparelho só o tipo e o username (RF-33)", async () => {
    sessaoDe("estudante");
    abrir("/app/estudante/registro");
    await screen.findByRole("heading", { name: "Registro diário" });
    expect(Object.keys(localStorage)).toEqual([CHAVE_DA_PISTA]);
    expect(JSON.parse(localStorage.getItem(CHAVE_DA_PISTA) ?? "")).toEqual({
      tipo: "ESTUDANTE",
      username: "ana",
    });
  });

  it("mostra a abertura enquanto verifica", async () => {
    servidor.use(
      http.get("/api-seed/estudante", async () => {
        await delay(200);
        return HttpResponse.json(estudante);
      }),
    );
    pista("ESTUDANTE");
    abrir("/app/estudante/registro");
    expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    expect(await screen.findByRole("heading", { name: "Registro diário" })).toBeInTheDocument();
  });

  it("servidor fora do ar mostra o erro e deixa tentar de novo", async () => {
    let tentativas = 0;
    servidor.use(
      http.get("/api-seed/estudante", () => {
        tentativas += 1;
        return tentativas <= 3
          ? new HttpResponse(null, { status: 503 })
          : HttpResponse.json(estudante);
      }),
    );
    pista("ESTUDANTE");
    abrir("/app/estudante/registro");
    const botao = await screen.findByRole("button", { name: "Tentar de novo" });
    expect(tentativas).toBe(3);
    await userEvent.click(botao);
    expect(await screen.findByRole("heading", { name: "Registro diário" })).toBeInTheDocument();
  });
});

describe("sem conexão (PRD §6)", () => {
  it("com pista, abre a tela mesmo com o aparelho offline", async () => {
    onlineManager.setOnline(false);
    servidor.use(http.get("/api-seed/estudante", () => HttpResponse.error()));
    pista("ESTUDANTE", "ana");
    abrir("/app/estudante/calendario");
    expect(await screen.findByRole("heading", { name: "Calendário" })).toBeInTheDocument();
  });

  it("sem pista, vai para o login", async () => {
    servidor.use(http.get("/api-seed/estudante", () => HttpResponse.error()));
    const app = abrir("/app/estudante/calendario");
    await waitFor(() =>
      expect(app.endereco_atual()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Fcalendario"),
    );
  });
});

describe("proteção das telas", () => {
  it("sem login, guarda a tela pedida no voltar (RF-13)", async () => {
    sessaoDe(null);
    const app = abrir("/app/estudante/feed");
    await waitFor(() =>
      expect(app.endereco_atual()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Ffeed"),
    );
  });

  it("guarda também a consulta da tela pedida", async () => {
    sessaoDe(null);
    const app = abrir("/app/estudante/feed?pagina=2");
    await waitFor(() =>
      expect(app.endereco_atual()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Ffeed%3Fpagina%3D2"),
    );
  });

  it("estudante numa tela do funcionário vai para a própria tela inicial (RF-14)", async () => {
    pista("ESTUDANTE");
    sessaoDe("estudante");
    const app = abrir("/app/funcionario/painel");
    await waitFor(() => expect(app.endereco_atual()).toBe("/app/estudante/registro"));
  });

  it("funcionário numa tela do estudante vai para o painel (RF-14)", async () => {
    pista("FUNCIONARIO");
    sessaoDe("funcionario");
    const app = abrir("/app/estudante/feed");
    await waitFor(() => expect(app.endereco_atual()).toBe("/app/funcionario/painel"));
  });

  it.each([
    ["ESTUDANTE", "estudante"],
    ["FUNCIONARIO", "funcionario"],
  ] as const)("Minha conta abre para %s", async (tipo, quem) => {
    pista(tipo);
    sessaoDe(quem);
    abrir("/app/conta");
    expect(await screen.findByRole("heading", { name: "Minha conta" })).toBeInTheDocument();
  });

  it("/app sem login vai para o login (RF-2)", async () => {
    sessaoDe(null);
    const app = abrir("/app");
    await waitFor(() => expect(app.endereco_atual()).toBe("/entrar"));
  });

  it("a landing não depende de sessão", () => {
    abrir("/");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});

describe("sessão que expira no uso (RF-11, RF-12)", () => {
  it("401 numa chamada leva ao login com o motivo e a tela de volta", async () => {
    pista("ESTUDANTE");
    sessaoDe("estudante");
    const app = abrir("/app/estudante/feed");
    await screen.findByRole("heading", { name: "Feed" });

    await falharUmaChamada(app, 401);

    await waitFor(() =>
      expect(app.endereco_atual()).toBe("/entrar?motivo=expirada&voltar=%2Fapp%2Festudante%2Ffeed"),
    );
    expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull();
    expect(app.clienteDeConsultas.getQueryData(["sessao"])).toBeNull();
  });

  it("401 fora do app leva ao login sem tela de volta", async () => {
    sessaoDe(null);
    const app = abrir("/cadastro");
    await screen.findByRole("heading", { name: "Criar conta" });
    await falharUmaChamada(app, 401);
    await waitFor(() => expect(app.endereco_atual()).toBe("/entrar?motivo=expirada"));
  });

  it("401 já no login não troca o endereço", async () => {
    sessaoDe(null);
    const app = abrir("/entrar?voltar=%2Fapp%2Festudante%2Ffeed");
    await screen.findByRole("heading", { name: "Olá" });
    await falharUmaChamada(app, 401);
    expect(app.endereco_atual()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Ffeed");
    expect(app.clienteDeConsultas.getQueryData(["sessao"])).toBeNull();
  });

  it.each([403, 404, 409])("%i numa chamada não tira a pessoa da tela", async (status) => {
    pista("ESTUDANTE");
    sessaoDe("estudante");
    const app = abrir("/app/estudante/feed");
    await screen.findByRole("heading", { name: "Feed" });

    await falharUmaChamada(app, status);

    expect(app.endereco_atual()).toBe("/app/estudante/feed");
    expect(localStorage.getItem(CHAVE_DA_PISTA)).not.toBeNull();
  });
});
