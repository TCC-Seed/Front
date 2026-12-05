import { queryOptions, useQuery } from "@tanstack/react-query";
import { descobrirSessao } from "@/lib/api/sessao";
import { apagarPista, gravarPista, lerPista } from "./pista";

export const CHAVE_DA_SESSAO = ["sessao"] as const;

export const consultaDaSessao = queryOptions({
  queryKey: CHAVE_DA_SESSAO,
  queryFn: async () => {
    const sessao = await descobrirSessao(lerPista());
    if (sessao) gravarPista(sessao);
    else apagarPista();
    return sessao;
  },
  staleTime: Infinity,
  networkMode: "always",
});

export function useSessao() {
  return useQuery(consultaDaSessao);
}
