import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { iesDoPerfil, painelVazio, perfilDe, registroDoDiaVazio, servidor } from "@/test/servidor";

function logadoComo(papel: "estudante" | "funcionario") {
  servidor.use(
    perfilDe(papel, "pessoa"),
    iesDoPerfil,
    registroDoDiaVazio,
    ...painelVazio,
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
}

function abrir(endereco: string) {
  logadoComo(endereco.startsWith("/app/funcionario") ? "funcionario" : "estudante");
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
  });
  render(<AppMontado {...app} />);
  return app.roteador;
}

describe("rotas", () => {
  it("abre a landing em /", () => {
    abrir("/");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Acessar plataforma/ })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it.each([
    ["/app/estudante/faq", "FAQ", "PLUS01"],
    ["/app/estudante/calendario", "Calendário", "US20"],
    ["/app/estudante/feed", "Feed", "US24"],
    ["/app/funcionario/formularios", "Formulários", "US9/US10"],
    ["/app/funcionario/feed", "Feed", "US21–US23"],
    ["/app/funcionario/eventos", "Eventos", "US17–US19"],
  ])("o endereço %s abre a própria tela", async (endereco, titulo, historia) => {
    abrir(endereco);
    expect(await screen.findByRole("heading", { level: 1, name: titulo })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(historia))).toBeInTheDocument();
  });

  it("o endereço do registro abre a tela do registro diário, sem o em construção", async () => {
    abrir("/app/estudante/registro");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Registro diário" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Em construção/)).not.toBeInTheDocument();
  });

  it.each([
    ["/app/conta", "Minha conta"],
    ["/app/conta/dados", "Meus dados"],
    ["/app/conta/senha", "Trocar a senha"],
    ["/app/conta/excluir", "Excluir conta"],
  ])("o endereço %s abre a tela da conta, sem o em construção", async (endereco, titulo) => {
    abrir(endereco);
    expect(await screen.findByRole("heading", { level: 1, name: titulo })).toBeInTheDocument();
    expect(screen.queryByText(/Em construção/)).not.toBeInTheDocument();
  });

  it("o endereço da estatística abre a estatística, sem o em construção", async () => {
    abrir("/app/estudante/estatistica");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Estatística" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Em construção/)).not.toBeInTheDocument();
  });

  it("o endereço do painel abre o painel do funcionário, sem o em construção", async () => {
    abrir("/app/funcionario/painel");
    expect(await screen.findByRole("heading", { level: 1, name: "Painel" })).toBeInTheDocument();
    expect(screen.queryByText(/Em construção/)).not.toBeInTheDocument();
  });

  it.each(["/entrar", "/app", "/cadastro", "/privacidade"])("o endereço %s existe", (endereco) => {
    abrir(endereco);
    expect(screen.queryByText("Página não encontrada")).not.toBeInTheDocument();
  });

  it.each([
    ["/app/estudante", "/app/estudante/registro"],
    ["/app/funcionario", "/app/funcionario/painel"],
  ])("%s sem aba vai para a tela inicial do papel", async (endereco, destino) => {
    const roteador = abrir(endereco);
    await waitFor(() => expect(roteador.state.location.pathname).toBe(destino));
  });

  it.each(["/qualquer", "/app/estudante/inexistente", "/app/conta/mais", "/entrar/mais"])(
    "%s mostra a página não encontrada com o caminho para o app",
    (endereco) => {
      abrir(endereco);
      expect(
        screen.getByRole("heading", { level: 1, name: "Página não encontrada" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Ir para o app" })).toHaveAttribute("href", "/app");
    },
  );
});
