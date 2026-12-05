import type { ProxyOptions } from "vite";

export const PREFIXO_API = "/api-seed";
export const ALVO_PADRAO = "http://localhost:8080";

export function criarProxyDaApi(alvo: string | undefined): Record<string, ProxyOptions> {
  return {
    [`^${PREFIXO_API}(/|$)`]: {
      target: alvo || ALVO_PADRAO,
      changeOrigin: true,
      rewrite: (caminho) => caminho.slice(PREFIXO_API.length) || "/",
    },
  };
}
