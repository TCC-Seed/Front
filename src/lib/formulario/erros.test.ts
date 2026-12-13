import { describe, expect, it } from "vitest";
import { tirarErros } from "./erros";

describe("tirarErros (RF-4)", () => {
  it("tira só os avisos dos campos editados", () => {
    expect(tirarErros({ titulo: "Informe o título.", link: "Link inválido." }, ["titulo"])).toEqual(
      {
        link: "Link inválido.",
      },
    );
  });

  it("devolve o mesmo objeto quando o campo editado não tinha aviso", () => {
    const erros = { link: "Link inválido." };
    expect(tirarErros(erros, ["titulo"])).toBe(erros);
  });
});
