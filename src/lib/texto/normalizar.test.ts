import { describe, expect, it } from "vitest";
import { normalizar } from "./normalizar";

describe("normalizar", () => {
  it.each([
    ["Saúde", "saude"],
    ["  HIDRATAÇÃO  ", "hidratacao"],
    ["Você vê", "voce ve"],
    ["", ""],
  ])("%j vira %j", (texto, esperado) => {
    expect(normalizar(texto)).toBe(esperado);
  });
});
