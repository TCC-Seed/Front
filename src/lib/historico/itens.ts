import { SECOES } from "@/lib/registro/secoes";
import type { Nota, Notas, Pendente, RegistroDiario } from "@/lib/registro/tipos";

export type ResumoDoItem = { geral: Nota | null; avaliadas: number; comAnotacao: boolean };

export type ItemDoHistorico = ResumoDoItem & {
  chave: string;
  data: string;
  id?: number;
  pendente: boolean;
};

export function resumoDoItem(notas: Notas, anotacao: string | undefined | null): ResumoDoItem {
  return {
    geral: notas.secaoBemEstar ?? null,
    avaliadas: SECOES.filter(({ campo }) => typeof notas[campo] === "number").length,
    comAnotacao: (anotacao ?? "").trim() !== "",
  };
}

export function itensDoHistorico(
  registros: readonly RegistroDiario[],
  pendentes: readonly Pendente[],
): ItemDoHistorico[] {
  const datasPendentes = new Set(pendentes.map(({ data }) => data));
  const guardados = pendentes
    .toSorted((a, b) => b.data.localeCompare(a.data))
    .map(({ data, notas, anotacao }) => ({
      chave: `pendente-${data}`,
      data,
      pendente: true,
      ...resumoDoItem(notas, anotacao),
    }));
  const enviados = registros
    .filter(({ dataPreenchimento }) => !datasPendentes.has(dataPreenchimento))
    .map((registro) => ({
      chave: `registro-${registro.id}`,
      data: registro.dataPreenchimento,
      id: registro.id,
      pendente: false,
      ...resumoDoItem(registro, registro.anotacao),
    }));
  return [...guardados, ...enviados];
}
