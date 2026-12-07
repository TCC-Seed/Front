import { useQuery } from "@tanstack/react-query";
import { listarTodasAsIes } from "@/lib/api/cadastro";

export const CHAVE_DAS_IES = ["ies", "todas"] as const;

const CINCO_MINUTOS = 5 * 60 * 1000;

export function useIes(ativa = true) {
  return useQuery({
    queryKey: CHAVE_DAS_IES,
    queryFn: ({ signal }) => listarTodasAsIes({ signal }),
    staleTime: CINCO_MINUTOS,
    enabled: ativa,
  });
}
