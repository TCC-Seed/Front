import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import Hero from "./Hero";

describe("seção de apresentação da landing", () => {
  it("apresenta a proposta e oferece os dois caminhos de navegação", () => {
    render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Saúde que\s*germina\s*no campus\./,
    );
    expect(screen.getByRole("link", { name: "Conhecer o app" })).toHaveAttribute(
      "href",
      "#solucao",
    );
    expect(screen.getByRole("link", { name: /Acessar plataforma/ })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("mostra a prévia da tela de registro do app", () => {
    render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("figure", { name: "Prévia da tela de registro do Seed" }),
    ).toBeInTheDocument();
  });
});
