import { describe, expect, it } from "vitest";
import { cortarDescricao, LIMITE_DA_DESCRICAO, partesComLinks } from "./texto";

describe("partesComLinks", () => {
  it("separa os endereços http e https do texto", () => {
    expect(partesComLinks("Veja https://unb.br/sono e http://a.b")).toEqual([
      { tipo: "texto", conteudo: "Veja " },
      { tipo: "link", conteudo: "https://unb.br/sono" },
      { tipo: "texto", conteudo: " e " },
      { tipo: "link", conteudo: "http://a.b" },
    ]);
  });

  it("deixa a pontuação final fora do link", () => {
    expect(partesComLinks("Acesse https://unb.br/sono.")).toEqual([
      { tipo: "texto", conteudo: "Acesse " },
      { tipo: "link", conteudo: "https://unb.br/sono" },
      { tipo: "texto", conteudo: "." },
    ]);
  });

  it("não transforma outros esquemas em link", () => {
    expect(partesComLinks("javascript:alert(1) ftp://x")).toEqual([
      { tipo: "texto", conteudo: "javascript:alert(1) ftp://x" },
    ]);
  });
});

describe("cortarDescricao", () => {
  it("não corta até o limite", () => {
    const texto = "a".repeat(LIMITE_DA_DESCRICAO);
    expect(cortarDescricao(texto)).toEqual({ texto, cortada: false });
  });

  it("corta acima do limite na última palavra inteira", () => {
    const texto = `${"palavra ".repeat(40)}fim`;
    const { texto: cortado, cortada } = cortarDescricao(texto, 20);
    expect(cortada).toBe(true);
    expect(cortado).toBe("palavra palavra…");
  });

  it("corta no limite quando não há espaço", () => {
    expect(cortarDescricao("a".repeat(LIMITE_DA_DESCRICAO + 1))).toEqual({
      texto: `${"a".repeat(LIMITE_DA_DESCRICAO)}…`,
      cortada: true,
    });
  });
});
