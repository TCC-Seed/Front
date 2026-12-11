import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import Footer from "./Footer";

describe("rodapé da landing", () => {
  it("mostra a marca, o link de entrada e as informações do projeto", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/app");
    expect(screen.getByText("TCC · Engenharia de Software · 2025")).toBeInTheDocument();
  });

  it("muda a cor do link enquanto o ponteiro está sobre ele", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    const entrar = screen.getByRole("link", { name: "Entrar" });

    fireEvent.mouseEnter(entrar);
    expect(entrar).toHaveStyle({ color: "#a8bfb0" });
    fireEvent.mouseLeave(entrar);
    expect(entrar).toHaveStyle({ color: "#6b8a99" });
  });
});
