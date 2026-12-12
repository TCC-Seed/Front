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

  it("marca o cabeçalho depois de rolar a página", () => {
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(60);
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    );
    const cabecalho = screen.getByRole("banner");
    expect(cabecalho).not.toHaveAttribute("data-rolado");

    fireEvent.scroll(window);

    expect(cabecalho).toHaveAttribute("data-rolado", "true");
    scrollY.mockRestore();
  });
});
