import { describe, expect, it } from "vitest";
import { versaoPorExtenso } from "./aviso";

describe("versaoPorExtenso", () => {
  it("escreve a data da versão por extenso, sem depender do fuso", () => {
    expect(versaoPorExtenso("2026-12-05")).toBe("5 de dezembro de 2026");
    expect(versaoPorExtenso("2027-01-01")).toBe("1 de janeiro de 2027");
  });
});
