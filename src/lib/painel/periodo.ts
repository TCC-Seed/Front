export type DiasDoPeriodo = 7 | 30 | 90;

export const OPCOES_DE_PERIODO: readonly DiasDoPeriodo[] = [7, 30, 90];

export const PERIODO_INICIAL: DiasDoPeriodo = 30;

export type Periodo = { dataInicio: string; dataFim: string };

const UM_DIA = 24 * 60 * 60 * 1000;

function paraData(dia: string): Date {
  return new Date(`${dia}T12:00:00Z`);
}

function paraDia(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function periodoDe(dias: DiasDoPeriodo, hoje: string): Periodo {
  const inicio = new Date(paraData(hoje).getTime() - (dias - 1) * UM_DIA);
  return { dataInicio: paraDia(inicio), dataFim: hoje };
}

export function diasDoPeriodo({ dataInicio, dataFim }: Periodo): string[] {
  const dias: string[] = [];
  const fim = paraData(dataFim).getTime();
  for (let atual = paraData(dataInicio).getTime(); atual <= fim; atual += UM_DIA) {
    dias.push(paraDia(new Date(atual)));
  }
  return dias;
}
