import { describe, expect, it } from "vitest";
import { destinoSeguro, telaInicial } from "./destino";

describe("telaInicial", () => {
  it("leva o estudante ao registro diário", () => {
    expect(telaInicial("ESTUDANTE")).toBe("/app/estudante/registro");
  });

  it("leva o funcionário ao painel", () => {
    expect(telaInicial("FUNCIONARIO")).toBe("/app/funcionario/painel");
  });
});

describe("destinoSeguro", () => {
  it.each([
    ["/app/estudante/feed", "/app/estudante/feed"],
    ["/app/funcionario/eventos", "/app/funcionario/eventos"],
    ["/app/estudante/feed?pagina=2", "/app/estudante/feed?pagina=2"],
    ["/app/conta#sair", "/app/conta#sair"],
    ["/app", "/app"],
    ["/app/", "/app/"],
    ["/app/estudante/../conta", "/app/conta"],
    ["/app/./estudante/%2e%2e/conta", "/app/conta"],
  ])("aceita o caminho interno %j", (voltar, esperado) => {
    expect(destinoSeguro(voltar)).toBe(esperado);
  });

  it.each([
    "https://mal.com",
    "http://localhost:5173/app/conta",
    "//mal.com",
    "//mal.com/app/conta",
    "/\\mal.com",
    "/app/\\mal.com",
    "\\\\mal.com",
    "/\t/mal.com",
    "javascript:alert(1)",
    "/entrar",
    "/",
    "/application",
    "/appx/conta",
    "app/estudante/feed",
    "/app/../entrar",
    "/app/%2e%2e/entrar",
    "",
    "   ",
    null,
    undefined,
  ])("recusa %j", (voltar) => {
    expect(destinoSeguro(voltar)).toBeNull();
  });

  it("nunca devolve um destino fora do app nem de outra origem", () => {
    const origem = "https://www.seeds.software";
    const alfabeto = ["/", "\\", ".", "a", "p", "%", "2", "e", "f", ":", "@", "?", "#", " ", "\t"];
    let semente = 20261203;
    const proximo = () => {
      semente = (Math.imul(semente, 1103515245) + 12345) >>> 0;
      return semente >>> 8;
    };
    const aceitos: string[] = [];
    const violacoes: string[] = [];
    for (let i = 0; i < 5000; i++) {
      const tamanho = 1 + (proximo() % 12);
      let voltar = ["", "/", "/app", "/app/", "//"][proximo() % 5];
      for (let j = 0; j < tamanho; j++) voltar += alfabeto[proximo() % alfabeto.length];
      const destino = destinoSeguro(voltar);
      if (destino === null) continue;
      aceitos.push(destino);
      const url = new URL(destino, origem);
      const dentroDoApp = url.pathname === "/app" || url.pathname.startsWith("/app/");
      if (url.origin !== origem || !dentroDoApp || !destino.startsWith("/app")) {
        violacoes.push(`${JSON.stringify(voltar)} -> ${JSON.stringify(destino)}`);
      }
    }
    expect(aceitos.length).toBeGreaterThan(100);
    expect(violacoes).toEqual([]);
  });
});
