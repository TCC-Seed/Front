import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ContagemPorCarinha from "./ContagemPorCarinha";

describe("contagem de dias por carinha", () => {
  it("mostra o singular para um dia avaliado e a proporção de cada nota", () => {
    render(<ContagemPorCarinha contagem={{ 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 }} avaliados={1} />);

    expect(screen.getByText("1 dia avaliado")).toBeInTheDocument();
    expect(screen.getByText("Muito bom")).toBeInTheDocument();
    const linha = screen.getByText("Muito bom").closest("li");
    expect(linha?.querySelector("[aria-hidden] > span")).toHaveStyle({ width: "100%" });
  });

  it("mostra o plural e evita divisão por zero quando nada foi avaliado", () => {
    render(<ContagemPorCarinha contagem={{ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }} avaliados={0} />);

    expect(screen.getByText("0 dias avaliados")).toBeInTheDocument();
    expect(screen.getAllByText("0")).toHaveLength(5);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});
