import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import Nav from "./Nav";

describe("navegação da landing", () => {
  it("mostra as seções e o acesso à plataforma", () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute("href", "#sobre");
    expect(screen.getByRole("link", { name: "Solução" })).toHaveAttribute("href", "#solucao");
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/app");
  });

  it("abre e fecha o menu móvel ao selecionar uma seção", () => {
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByLabelText("Menu"));
    expect(screen.getAllByRole("link", { name: "Problema" })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("link", { name: "Problema" })[1]);
    expect(screen.getAllByRole("link", { name: "Problema" })).toHaveLength(1);
  });

  it("altera a aparência após rolar e redefine os estilos dos links ao sair com o ponteiro", () => {
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(60);
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    );
    const cabecalho = screen.getByRole("banner");
    fireEvent.scroll(window);
    expect(cabecalho).toHaveStyle({
      background: "rgba(13,17,23,0.92)",
      backdropFilter: "blur(12px)",
    });

    const sobre = screen.getByRole("link", { name: "Sobre" });
    fireEvent.mouseEnter(sobre);
    expect(sobre).toHaveStyle({ color: "rgb(74, 222, 128)" });
    fireEvent.mouseLeave(sobre);
    expect(sobre).toHaveStyle({ color: "rgb(168, 191, 176)" });
    scrollY.mockRestore();
  });
});
