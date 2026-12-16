import { describe, expect, it } from "vitest";
import { notaDaResposta, resumoDaEscala, tipoDaPergunta } from "./escala";

describe("tipoDaPergunta", () => {
  it("é texto quando a API não manda o tipo", () => {
    expect(tipoDaPergunta({})).toBe("TEXTO");
    expect(tipoDaPergunta({ tipo: null })).toBe("TEXTO");
  });

  it("reconhece a escala", () => {
    expect(tipoDaPergunta({ tipo: "ESCALA" })).toBe("ESCALA");
  });
});

describe("notaDaResposta", () => {
  it.each([
    ["1", 1],
    [" 5 ", 5],
    ["3", 3],
  ])("%j vira %i", (texto, nota) => {
    expect(notaDaResposta(texto)).toBe(nota);
  });

  it.each(["", "0", "6", "3,5", "Bom", null, undefined])("%j não é nota", (texto) => {
    expect(notaDaResposta(texto)).toBeNull();
  });
});

describe("resumoDaEscala", () => {
  it("conta cada carinha e tira a média só das notas válidas", () => {
    expect(resumoDaEscala(["5", "4", "4", "2", "texto solto"])).toEqual({
      contagem: { 1: 0, 2: 1, 3: 0, 4: 2, 5: 1 },
      avaliadas: 4,
      media: 3.75,
    });
  });

  it("sem notas não tem média", () => {
    expect(resumoDaEscala([])).toEqual({
      contagem: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      avaliadas: 0,
      media: null,
    });
  });
});
