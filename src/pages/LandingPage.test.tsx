import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import LandingPage from "./LandingPage";

describe("LandingPage", () => {
  it("mostra o título principal e o acesso ao app", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    for (const link of screen.getAllByRole("link", { name: "Entrar" })) {
      expect(link).toHaveAttribute("href", "/app");
    }
    expect(screen.getByRole("link", { name: /Acessar plataforma/ })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("não busca fontes fora do app", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(document.head.querySelector('link[href*="fonts.googleapis.com"]')).toBeNull();
  });

  it("sem a conta excluída, não mostra a faixa", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Sua conta foi excluída.")).not.toBeInTheDocument();
  });

  it("depois da exclusão, mostra a faixa Sua conta foi excluída.", () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/", state: { contaExcluida: true } }]}>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Sua conta foi excluída.");
  });

  it("organiza a página em conteúdo principal e rodapé", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
