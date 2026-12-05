import { describe, expect, it } from "vitest";
import { PAISES, PAIS_PADRAO } from "./paises";

describe("PAISES", () => {
  it("tem o Brasil, que é o padrão", () => {
    expect(PAIS_PADRAO).toBe("Brasil");
    expect(PAISES).toContain("Brasil");
  });

  it("está em ordem alfabética", () => {
    const ordenados = PAISES.toSorted((a, b) => a.localeCompare(b, "pt-BR"));
    expect(PAISES).toEqual(ordenados);
  });

  it("não repete nomes", () => {
    expect(new Set(PAISES).size).toBe(PAISES.length);
  });

  it("cabe no limite da API", () => {
    expect(PAISES.filter((pais) => pais.length > 50)).toEqual([]);
  });

  it("traz os nomes em português", () => {
    expect(PAISES).toEqual(expect.arrayContaining(["Alemanha", "Estados Unidos", "Japão"]));
    expect(PAISES.length).toBeGreaterThan(240);
  });
});
