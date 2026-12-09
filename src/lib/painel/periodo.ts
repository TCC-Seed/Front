export type DiasDoPeriodo = number;

export const OPCOES_DE_PERIODO: readonly DiasDoPeriodo[] = [1, 7, 100];

export const PERIODO_INICIAL: DiasDoPeriodo = 1;

export const DIAS_DA_SEMANA = 7;

const MAXIMO_DE_DIAS_POR_DIA = 31;

export type Periodo = { dataInicio: string; dataFim: string };

export type Agrupamento = "dia" | "semana";

const UM_DIA = 24 * 60 * 60 * 1000;

function paraData(dia: string): Date {
  return new Date(`${dia}T12:00:00Z`);
}

function paraDia(data: Date): string {
  return data.toISOString().slice(0, 10);
}

export function rotuloDoPeriodo(dias: DiasDoPeriodo): string {
  return dias === 1 ? "1 dia" : `${dias} dias`;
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

export function agrupamentoDe(periodo: Periodo): Agrupamento {
  return diasDoPeriodo(periodo).length > MAXIMO_DE_DIAS_POR_DIA ? "semana" : "dia";
}

export function blocosDoPeriodo(periodo: Periodo, agrupamento: Agrupamento): string[][] {
  const dias = diasDoPeriodo(periodo);
  if (agrupamento === "dia") return dias.map((dia) => [dia]);
  const blocos: string[][] = [];
  for (let fim = dias.length; fim > 0; fim -= DIAS_DA_SEMANA) {
    blocos.unshift(dias.slice(Math.max(fim - DIAS_DA_SEMANA, 0), fim));
  }
  return blocos;
}
