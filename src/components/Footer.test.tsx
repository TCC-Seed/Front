import { render, screen } from "@testing-library/react";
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
});
