import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Problem from "./Problem";

describe("seção de problemas", () => {
  it("apresenta os desafios de saúde universitária", () => {
    render(<Problem />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "O ambiente universitário tem adoecido seus estudantes.",
    );
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(4);
    expect(screen.getByRole("heading", { name: "Falta de Dados" })).toBeInTheDocument();
  });

  it("destaca um cartão no ponteiro e restaura o estilo ao sair", () => {
    render(<Problem />);
    const titulo = screen.getByRole("heading", { name: "Saúde Mental" });
    const cartao = titulo.parentElement;

    expect(cartao).not.toBeNull();
    fireEvent.mouseEnter(cartao!);
    expect(cartao).toHaveStyle({
      borderColor: "rgba(74,222,128,0.3)",
      transform: "translateY(-4px)",
    });
    fireEvent.mouseLeave(cartao!);
    expect(cartao).toHaveStyle({ borderColor: "rgb(42, 53, 64)", transform: "translateY(0)" });
  });
});
