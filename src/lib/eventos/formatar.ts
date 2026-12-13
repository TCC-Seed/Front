import type { Evento } from "@/lib/api/eventos";
import { formatarDiaEMes } from "@/lib/datas/brasilia";

type Periodo = Pick<Evento, "dataInicio" | "dataFim" | "horaInicio">;

export function periodoDoEvento({ dataInicio, dataFim, horaInicio }: Periodo): string {
  const varios = dataFim !== null && dataFim > dataInicio;
  const datas = varios
    ? `${formatarDiaEMes(dataInicio)} a ${formatarDiaEMes(dataFim)}`
    : formatarDiaEMes(dataInicio);
  return horaInicio ? `${datas}, às ${horaInicio.slice(0, 5)}` : datas;
}
