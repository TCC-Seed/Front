import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Team from "./Team";

describe("seção sobre o projeto", () => {
  it("explica o objetivo do TCC e apresenta suas áreas", () => {
    render(<Team />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Trabalho de Conclusão de Curso" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Engenharia de Software")).toBeInTheDocument();
    expect(screen.getByText("Dados em Saúde")).toBeInTheDocument();
  });
});
