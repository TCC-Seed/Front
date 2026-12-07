import { act, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { registroDoDiaVazio, servidor } from "@/test/servidor";

const AVISO = "Sem conexão com a internet";

function mudarConexao(conectado: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(conectado);
  act(() => {
    window.dispatchEvent(new Event(conectado ? "online" : "offline"));
  });
}

function abrir(endereco: string) {
  servidor.use(
    http.get("/api-seed/estudante", () => HttpResponse.json({ username: "ana" })),
    registroDoDiaVazio,
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("aviso de sem conexão (RF-28)", () => {
  it("não aparece com a internet funcionando", async () => {
    abrir("/app/estudante/registro");
    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
  });

  it("aparece no topo quando a conexão cai, sem tirar a estrutura do app", async () => {
    abrir("/app/estudante/registro");
    await screen.findByRole("navigation", { name: "Navegação do app" });
    mudarConexao(false);

    const aviso = screen.getByRole("status", { name: AVISO });
    expect(aviso).toHaveTextContent(AVISO);
    expect(document.body.firstElementChild?.firstElementChild).toBe(aviso);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navegação do app" })).toBeInTheDocument();
  });

  it("some sozinho quando a conexão volta", async () => {
    abrir("/app/estudante/registro");
    await screen.findByRole("navigation", { name: "Navegação do app" });
    mudarConexao(false);
    expect(screen.getByText(AVISO)).toBeInTheDocument();

    mudarConexao(true);
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument();
  });

  it("já abre com o aviso se o aparelho estiver sem rede", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    abrir("/entrar");
    expect(await screen.findByRole("status", { name: AVISO })).toBeInTheDocument();
  });
});
