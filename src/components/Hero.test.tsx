import { fireEvent, render, screen } from "@testing-library/react";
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

  it("aplica e remove os realces dos links ao receber eventos do ponteiro", () => {
    render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>,
    );
    const conhecer = screen.getByRole("link", { name: "Conhecer o app" });
    const acessar = screen.getByRole("link", { name: /Acessar plataforma/ });

    fireEvent.mouseEnter(conhecer);
    expect(conhecer).toHaveStyle({ background: "rgb(34, 197, 94)", transform: "translateY(-2px)" });
    fireEvent.mouseLeave(conhecer);
    expect(conhecer).toHaveStyle({ background: "rgb(74, 222, 128)", transform: "translateY(0)" });
    fireEvent.mouseEnter(acessar);
    expect(acessar).toHaveStyle({ borderColor: "rgb(74, 222, 128)", color: "rgb(232, 240, 234)" });
    fireEvent.mouseLeave(acessar);
    expect(acessar).toHaveStyle({ borderColor: "rgb(42, 53, 64)", color: "rgb(168, 191, 176)" });
  });
});
