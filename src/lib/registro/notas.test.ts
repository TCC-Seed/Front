import { describe, expect, it } from "vitest";
import { NOTAS } from "./notas";

describe("NOTAS", () => {
  it("vai da pior à melhor, com os nomes lidos pelo leitor de tela", () => {
    expect(NOTAS.map(({ valor, nome }) => [valor, nome])).toEqual([
      [1, "Muito mal"],
      [2, "Mal"],
      [3, "Mais ou menos"],
      [4, "Bem"],
      [5, "Muito bem"],
    ]);
  });

  it("inverte a escala de cores do protótipo: 1 vermelho, 5 verde", () => {
    expect(NOTAS.map(({ cor }) => cor)).toEqual([
      "bg-humor-5",
      "bg-humor-4",
      "bg-humor-3",
      "bg-humor-2",
      "bg-humor-1",
    ]);
  });
});
