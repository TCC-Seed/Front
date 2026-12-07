import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COR_DO_TEMA } from "./cores";
import { razaoDeContraste } from "./contraste";

const css = readFileSync(path.resolve(import.meta.dirname, "../../index.css"), "utf8");

function token(nome: string) {
  const achado = new RegExp(`--color-${nome}:\\s*(#[0-9a-f]{6});`, "i").exec(css);
  if (!achado?.[1]) throw new Error(`token --color-${nome} ausente no index.css`);
  return achado[1];
}

const BRANCO = "#ffffff";

function cor(nome: string) {
  return nome === "branco" ? BRANCO : token(nome);
}

describe("razaoDeContraste", () => {
  it("preto sobre branco é o máximo, 21:1", () => {
    expect(razaoDeContraste("#000000", BRANCO)).toBeCloseTo(21, 5);
  });

  it("a mesma cor é o mínimo, 1:1", () => {
    expect(razaoDeContraste("#75caa8", "#75caa8")).toBeCloseTo(1, 5);
  });

  it("não depende da ordem das cores", () => {
    expect(razaoDeContraste(BRANCO, "#2f7a5c")).toBeCloseTo(razaoDeContraste("#2f7a5c", BRANCO));
  });

  it.each([
    ["#777777", 4.48],
    ["#767676", 4.54],
    ["#0a0a0a", 19.8],
  ])("%s sobre branco dá %s:1, como nas tabelas da WCAG", (texto, esperado) => {
    expect(razaoDeContraste(texto, BRANCO)).toBeCloseTo(esperado, 2);
  });

  it("aceita maiúsculas", () => {
    expect(razaoDeContraste("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
  });

  it.each(["75caa8", "#75caa", "#75caa8f", "#gggggg", ""])(
    "recusa a cor inválida %j",
    (invalida) => {
      expect(() => razaoDeContraste(invalida, BRANCO)).toThrow("Cor inválida");
    },
  );
});

describe("contraste do tema (WCAG AA, texto normal ≥ 4,5:1)", () => {
  it.each([
    ["tinta", "menta"],
    ["tinta", "branco"],
    ["menta-escuro", "branco"],
  ])("texto %s sobre %s", (texto, fundo) => {
    expect(razaoDeContraste(cor(texto), cor(fundo))).toBeGreaterThanOrEqual(4.5);
  });

  it("texto branco sobre o menta não passa, por isso nunca é usado", () => {
    expect(razaoDeContraste(BRANCO, token("menta"))).toBeLessThan(4.5);
  });

  it("a cor da barra do navegador é o menta do tema", () => {
    expect(COR_DO_TEMA).toBe(token("menta"));
  });

  it.each(["1", "2", "3", "4", "5"])("a escala de humor %s existe", (nivel) => {
    expect(token(`humor-${nivel}`)).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it.each(["1", "2", "3", "4", "5"])(
    "a carinha em tinta sobre o humor %s se vê (objeto gráfico, ≥ 3:1)",
    (nivel) => {
      expect(razaoDeContraste(token("tinta"), token(`humor-${nivel}`))).toBeGreaterThanOrEqual(3);
    },
  );

  it("o anel da carinha escolhida, em tinta, se vê sobre o branco (≥ 3:1)", () => {
    expect(razaoDeContraste(token("tinta"), BRANCO)).toBeGreaterThanOrEqual(3);
  });
});
