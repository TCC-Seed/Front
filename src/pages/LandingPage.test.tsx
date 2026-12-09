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

  it("carrega as fontes do Google só para si, uma vez", () => {
    const { unmount } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    unmount();
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    const folhas = document.head.querySelectorAll(
      'link[rel="stylesheet"][href^="https://fonts.googleapis.com/css2"]',
    );
    expect(folhas).toHaveLength(1);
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

  it("marca a página para o fundo escuro ficar só na landing", () => {
    const { container } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(container.querySelector("[data-landing]")).not.toBeNull();
  });
});
