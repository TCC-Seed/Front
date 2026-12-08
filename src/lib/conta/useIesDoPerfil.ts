import { useQuery } from "@tanstack/react-query";
import { buscarIes } from "@/lib/api/conta";

const CINCO_MINUTOS = 5 * 60 * 1000;

export function useIesDoPerfil(iesId: number | undefined) {
  return useQuery({
    queryKey: ["ies", iesId],
    queryFn: ({ signal }) => buscarIes(iesId as number, signal),
    enabled: iesId !== undefined,
    staleTime: CINCO_MINUTOS,
    retry: false,
  });
}
