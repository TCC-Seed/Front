import { describe, expect, it } from "vitest";
import { ALVO_PADRAO, PREFIXO_API, criarProxyDaApi } from "./proxy-api";
import vercel from "../vercel.json";

describe("proxy da API no Vite", () => {
  const [[chave, opcoes]] = Object.entries(criarProxyDaApi(undefined));
  const casa = (caminho: string) => new RegExp(chave).test(caminho);

  it("usa o prefixo combinado com o cliente HTTP", () => {
    expect(PREFIXO_API).toBe("/api-seed");
  });

  it("repassa só o prefixo exato", () => {
    expect(casa("/api-seed/IES")).toBe(true);
    expect(casa("/api-seed")).toBe(true);
    expect(casa("/api-seedx/IES")).toBe(false);
    expect(casa("/app/api-seed/IES")).toBe(false);
  });

  it("remove o prefixo e mantém o resto do caminho e a consulta", () => {
    expect(opcoes.rewrite?.("/api-seed/IES")).toBe("/IES");
    expect(opcoes.rewrite?.("/api-seed/api/estudante/formularios-base/respostas?page=0")).toBe(
      "/api/estudante/formularios-base/respostas?page=0",
    );
  });

  it("aponta para o backend local por padrão e troca a origem", () => {
    expect(ALVO_PADRAO).toBe("http://localhost:8080");
    expect(opcoes.target).toBe(ALVO_PADRAO);
    expect(opcoes.changeOrigin).toBe(true);
  });

  it("aceita outro backend pela variável SEED_API_URL", () => {
    const [[, outro]] = Object.entries(criarProxyDaApi("http://localhost:18080"));
    expect(outro.target).toBe("http://localhost:18080");
  });

  it("usa o backend padrão para variável vazia e transforma a raiz do prefixo em /", () => {
    const [[, padrao]] = Object.entries(criarProxyDaApi(""));

    expect(padrao.target).toBe(ALVO_PADRAO);
    expect(padrao.rewrite?.("/api-seed")).toBe("/");
  });
});

describe("rewrite da Vercel", () => {
  it("repassa o prefixo para a API de produção por HTTP, do lado do servidor", () => {
    expect(vercel.rewrites[0]).toEqual({
      source: "/api-seed/:path*",
      destination: "http://api.seeds.software/:path*",
    });
  });

  it("termina com o fallback da SPA", () => {
    expect(vercel.rewrites.at(-1)).toEqual({ source: "/(.*)", destination: "/index.html" });
  });
});
