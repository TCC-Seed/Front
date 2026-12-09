import {
  agrupamentoDe,
  blocosDoPeriodo,
  type Agrupamento,
  type Periodo,
} from "@/lib/painel/periodo";
import { media, type PontoDaEvolucao } from "@/lib/painel/resumo";
import type { CampoDaSecao, Nota, RegistroDiario } from "@/lib/registro/tipos";

export type ContagemPorNota = Record<Nota, number>;

export type ResumoDaSecao = {
  pontos: PontoDaEvolucao[];
  agrupamento: Agrupamento;
  contagem: ContagemPorNota;
  avaliados: number;
};

export function resumirSecao(
  registros: readonly RegistroDiario[],
  campo: CampoDaSecao,
  periodo: Periodo,
): ResumoDaSecao {
  const notaDoDia = new Map<string, Nota>();
  for (const registro of registros) {
    const nota = registro[campo];
    if (nota !== null && nota !== undefined) notaDoDia.set(registro.dataPreenchimento, nota);
  }

  const agrupamento = agrupamentoDe(periodo);
  const pontos = blocosDoPeriodo(periodo, agrupamento).map((dias) => {
    const notas = dias.flatMap((dia) => {
      const nota = notaDoDia.get(dia);
      return nota === undefined ? [] : [nota];
    });
    return {
      data: dias[0] ?? periodo.dataInicio,
      fim: dias.at(-1) ?? periodo.dataFim,
      media: media(notas),
      registros: notas.length,
    };
  });

  const contagem: ContagemPorNota = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const [dia, nota] of notaDoDia) {
    if (dia >= periodo.dataInicio && dia <= periodo.dataFim) contagem[nota] += 1;
  }
  const avaliados = Object.values(contagem).reduce((soma, quantos) => soma + quantos, 0);

  return { pontos, agrupamento, contagem, avaliados };
}
