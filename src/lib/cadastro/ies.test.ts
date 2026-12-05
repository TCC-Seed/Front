import { describe, expect, it } from "vitest";
import type { Ies } from "@/lib/api/tipos";
import { filtrarIes, rotuloDaIes } from "./ies";

const unb: Ies = { id: 1, nome: "Universidade de Brasília", regiaoAdministrativa: "Plano Piloto" };
const ceub: Ies = { id: 2, nome: "UniCEUB", regiaoAdministrativa: null };
const iesb: Ies = { id: 3, nome: "IESB", regiaoAdministrativa: "Asa Sul" };

describe("rotuloDaIes", () => {
  it("mostra o nome e a região", () => {
    expect(rotuloDaIes(unb)).toBe("Universidade de Brasília — Plano Piloto");
  });

  it("sem região, só o nome", () => {
    expect(rotuloDaIes(ceub)).toBe("UniCEUB");
  });
});

describe("filtrarIes", () => {
  const todas = [iesb, ceub, unb];

  it("busca vazia devolve todas", () => {
    expect(filtrarIes(todas, "  ")).toEqual(todas);
  });

  it.each(["brasilia", "BRASÍLIA", "  universidade de bras "])(
    "ignora acento, caixa e espaços nas pontas (%j)",
    (busca) => {
      expect(filtrarIes(todas, busca)).toEqual([unb]);
    },
  );

  it("procura em qualquer parte do nome", () => {
    expect(filtrarIes(todas, "ceu")).toEqual([ceub]);
  });

  it("não procura na região", () => {
    expect(filtrarIes(todas, "asa sul")).toEqual([]);
  });
});
