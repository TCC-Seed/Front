import { describe, expect, it } from "vitest";
import { iniciais } from "./iniciais";

describe("iniciais", () => {
  it.each([
    ["maria.silva", "MS"],
    ["ana", "AN"],
    ["joao_pedro", "JP"],
    ["x", "X"],
    ["maria-clara.souza", "MS"],
    ["_ana_", "AN"],
    ["ana2024", "AN"],
    ["élan.ávila", "ÉÁ"],
    ["ANA.b", "AB"],
  ])("%s vira %s", (username, esperado) => {
    expect(iniciais(username)).toBe(esperado);
  });

  it.each(["", "___", ".-."])("sem letra nem número (%j) não inventa iniciais", (username) => {
    expect(iniciais(username)).toBe("");
  });
});
