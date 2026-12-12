import { act, render, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { registroDoDiaVazio, servidor } from "@/test/servidor";

type Papel = "estudante" | "funcionario";

function abrir(endereco: string, papel: Papel, username = "pessoa") {
  servidor.use(
    http.get(`/api-seed/${papel}`, () => HttpResponse.json({ username })),
    registroDoDiaVazio,
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

async function abas() {
  const barra = await screen.findByRole("navigation", { name: "Navegação do app" });
  return within(barra).getAllByRole("link");
}

describe("barra inferior do estudante (RF-19, RF-21)", () => {
  it("tem as cinco abas, nessa ordem, com rótulo e endereço", async () => {
    abrir("/app/estudante/registro", "estudante");
    const links = await abas();
    expect(links.map((link) => link.textContent)).toEqual([
      "Estatística",
      "Formulários",
      "Registro",
      "Calendário",
      "Feed",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/app/estudante/estatistica",
      "/app/estudante/formularios",
      "/app/estudante/registro",
      "/app/estudante/calendario",
      "/app/estudante/feed",
    ]);
  });

  it("marca só a aba aberta como atual", async () => {
    abrir("/app/estudante/registro", "estudante");
    const links = await abas();
    const atuais = links.filter((link) => link.getAttribute("aria-current") === "page");
    expect(atuais.map((link) => link.textContent)).toEqual(["Registro"]);
  });

  it("cada aba tem um ícone", async () => {
    abrir("/app/estudante/feed", "estudante");
    for (const link of await abas()) {
      expect(link.querySelector("svg")).not.toBeNull();
    }
  });
});

describe("barra inferior do funcionário (RF-20)", () => {
  it("tem as quatro abas, nessa ordem, e nenhuma do estudante", async () => {
    abrir("/app/funcionario/painel", "funcionario");
    const links = await abas();
    expect(links.map((link) => link.textContent)).toEqual([
      "Painel",
      "Formulários",
      "Feed",
      "Eventos",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/app/funcionario/painel",
      "/app/funcionario/formularios",
      "/app/funcionario/feed",
      "/app/funcionario/eventos",
    ]);
  });

  it("na conta, mostra as abas do próprio papel e nenhuma como atual", async () => {
    abrir("/app/conta", "funcionario");
    const links = await abas();
    expect(links.map((link) => link.textContent)).toEqual([
      "Painel",
      "Formulários",
      "Feed",
      "Eventos",
    ]);
    expect(links.some((link) => link.hasAttribute("aria-current"))).toBe(false);
  });
});

describe("cabeçalho (RF-18)", () => {
  it("mostra as iniciais do username e o caminho para a conta", async () => {
    abrir("/app/estudante/registro", "estudante", "maria.silva");
    const cabecalho = await screen.findByRole("banner");
    expect(within(cabecalho).getByText("MS")).toBeInTheDocument();
    expect(within(cabecalho).getByText("Conectado como maria.silva")).toBeInTheDocument();
    expect(within(cabecalho).getByRole("link", { name: "Minha conta" })).toHaveAttribute(
      "href",
      "/app/conta",
    );
  });

  it("a tela aberta fica no conteúdo principal, entre o cabeçalho e a barra", async () => {
    abrir("/app/estudante/calendario", "estudante");
    const titulo = await screen.findByRole("heading", { level: 1, name: "Calendário" });
    const principal = screen.getByRole("main");
    expect(principal).toContainElement(titulo);
    expect(within(principal).getByText(/US20/)).toBeInTheDocument();
    expect(principal).not.toContainElement(screen.getByRole("banner"));
    expect(principal).not.toContainElement(
      screen.getByRole("navigation", { name: "Navegação do app" }),
    );
  });
});

describe("cor da barra do navegador", () => {
  afterEach(() => {
    document.head.querySelector('meta[name="theme-color"]')?.remove();
  });

  it("fica menta dentro do app e volta à da landing ao sair", async () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#0d1117";
    document.head.append(meta);

    const app = abrir("/app/estudante/registro", "estudante");
    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(meta.content).toBe("#75caa8");

    await act(() => app.roteador.navigate("/"));
    expect(meta.content).toBe("#0d1117");
  });

  it("sem a meta no documento, o app abre do mesmo jeito", async () => {
    abrir("/app/estudante/registro", "estudante");
    expect(await screen.findByRole("navigation", { name: "Navegação do app" })).toBeInTheDocument();
  });
});
