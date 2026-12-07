import { describe, expect, it } from "vitest";
import { SECOES } from "./secoes";

describe("SECOES", () => {
  it("tem as 14 seções na ordem combinada", () => {
    expect(SECOES.map(({ rotulo }) => rotulo)).toEqual([
      "Saúde mental",
      "Sono",
      "Alimentação",
      "Hidratação",
      "Exercícios físicos",
      "Vida acadêmica",
      "Trabalho",
      "Vida social",
      "Lazer",
      "Cultura",
      "Finanças",
      "Vida amorosa",
      "Acesso à saúde",
      "Autoconhecimento",
    ]);
  });

  it("liga cada rótulo ao campo da API", () => {
    expect(SECOES[0]).toEqual({ campo: "secaoMental", rotulo: "Saúde mental" });
    expect(SECOES[5]).toEqual({ campo: "secaoAcademia", rotulo: "Vida acadêmica" });
    expect(SECOES[12]).toEqual({ campo: "secaoAcess", rotulo: "Acesso à saúde" });
    expect(SECOES[13]).toEqual({ campo: "secaoAutoconhecimento", rotulo: "Autoconhecimento" });
  });

  it("não repete campo", () => {
    expect(new Set(SECOES.map(({ campo }) => campo)).size).toBe(14);
  });
});
