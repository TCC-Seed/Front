import { render, screen } from "@testing-library/react";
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
});
