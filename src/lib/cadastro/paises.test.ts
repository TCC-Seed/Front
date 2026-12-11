import { afterEach, describe, expect, it, vi } from "vitest";
import { PAISES, PAIS_PADRAO } from "./paises";

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("lista de países", () => {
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

  it("usa o código como fallback e remove rótulos que ainda são códigos ISO", async () => {
    class DisplayNamesDeTeste {
      of(codigo: string) {
        return codigo === "AD" ? undefined : "País traduzido";
      }
    }
    vi.spyOn(Intl, "DisplayNames").mockImplementation(
      DisplayNamesDeTeste as unknown as typeof Intl.DisplayNames,
    );
    vi.resetModules();

    const { PAISES: paisesCarregados } = await import("./paises");

    expect(paisesCarregados).toEqual(["País traduzido"]);
    expect(paisesCarregados).not.toContain("AD");
  });
});
