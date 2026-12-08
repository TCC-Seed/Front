import { useQuery } from "@tanstack/react-query";
import { buscarPainel } from "@/lib/api/painel";
import { periodoDe, type DiasDoPeriodo } from "./periodo";

export function usePainel(dias: DiasDoPeriodo, hoje: string) {
  const periodo = periodoDe(dias, hoje);
  const consulta = useQuery({
    queryKey: ["painel", periodo.dataInicio, periodo.dataFim],
    queryFn: ({ signal }) => buscarPainel(periodo, { signal }),
  });
  return { periodo, consulta };
}
