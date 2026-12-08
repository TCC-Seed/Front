import { useQuery } from "@tanstack/react-query";
import { buscarPerfil } from "@/lib/api/conta";
import type { TipoUsuario } from "@/lib/api/tipos";

const UM_MINUTO = 60 * 1000;

export function chaveDoPerfil(tipo: TipoUsuario) {
  return ["perfil", tipo] as const;
}

export function usePerfil<T extends TipoUsuario>(tipo: T) {
  return useQuery({
    queryKey: chaveDoPerfil(tipo),
    queryFn: ({ signal }) => buscarPerfil(tipo, signal),
    staleTime: UM_MINUTO,
  });
}
