import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SeloDaNota from "./SeloDaNota";

describe("selo da nota", () => {
  it("usa o tamanho médio padrão e a cor correspondente à nota", () => {
    const { container } = render(<SeloDaNota nota={3} />);

    expect(container.firstElementChild).toHaveClass("size-10", "bg-humor-3");
  });

  it.each([
    [1, "bg-humor-5"],
    [2, "bg-humor-4"],
    [3, "bg-humor-3"],
    [4, "bg-humor-2"],
    [5, "bg-humor-1"],
  ] as const)("mostra a nota %i no tamanho pequeno", (nota, cor) => {
    const { container } = render(<SeloDaNota nota={nota} tamanho="pequeno" />);

    expect(container.firstElementChild).toHaveClass("size-8", cor);
  });
});
