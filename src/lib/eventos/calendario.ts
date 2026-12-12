import type { Evento } from "@/lib/api/eventos";

export type DiaDaGrade = { data: string; doMes: boolean };

export const MAXIMO_DE_DIAS_DO_EVENTO = 366;
const UM_DIA = 86_400_000;

function paraDate(data: string): Date {
  return new Date(`${data}T00:00:00Z`);
}

function paraTexto(data: Date): string {
  return data.toISOString().slice(0, 10);
}

function somarDias(data: string, dias: number): string {
  return paraTexto(new Date(paraDate(data).getTime() + dias * UM_DIA));
}

export function mesDe(data: string): string {
  return data.slice(0, 7);
}

export function mesVizinho(mes: string, deslocamento: number): string {
  const [ano = 0, numero = 1] = mes.split("-").map(Number);
  const data = new Date(Date.UTC(ano, numero - 1 + deslocamento, 1));
  return paraTexto(data).slice(0, 7);
}

export function semanasDoMes(mes: string): DiaDaGrade[][] {
  const primeiro = `${mes}-01`;
  const recuo = paraDate(primeiro).getUTCDay();
  const diasNoMes = paraDate(`${mesVizinho(mes, 1)}-01`).getTime() - paraDate(primeiro).getTime();
  const total = Math.ceil((recuo + diasNoMes / UM_DIA) / 7) * 7;
  const inicio = somarDias(primeiro, -recuo);
  const dias = Array.from({ length: total }, (_, posicao) => {
    const data = somarDias(inicio, posicao);
    return { data, doMes: mesDe(data) === mes };
  });
  return Array.from({ length: total / 7 }, (_, semana) => dias.slice(semana * 7, semana * 7 + 7));
}

export function ultimoDiaDoEvento({ dataInicio, dataFim }: Evento): string {
  return dataFim !== null && dataFim > dataInicio ? dataFim : dataInicio;
}

export function diasDoEvento(evento: Evento): string[] {
  const dias = [evento.dataInicio];
  const fim = ultimoDiaDoEvento(evento);
  while (dias.length < MAXIMO_DE_DIAS_DO_EVENTO && (dias.at(-1) ?? fim) < fim) {
    dias.push(somarDias(dias.at(-1) ?? fim, 1));
  }
  return dias;
}

function compararEventos(a: Evento, b: Evento): number {
  const porData = a.dataInicio.localeCompare(b.dataInicio);
  if (porData !== 0) return porData;
  if (a.horaInicio === b.horaInicio) return a.id - b.id;
  if (a.horaInicio === null) return 1;
  if (b.horaInicio === null) return -1;
  return a.horaInicio.localeCompare(b.horaInicio);
}

export function eventosPorDia(eventos: readonly Evento[]): Map<string, Evento[]> {
  const porDia = new Map<string, Evento[]>();
  for (const evento of eventos.toSorted(compararEventos)) {
    for (const dia of diasDoEvento(evento)) porDia.set(dia, [...(porDia.get(dia) ?? []), evento]);
  }
  return porDia;
}

export function proximosEventos(eventos: readonly Evento[], hoje: string): Evento[] {
  return eventos.filter((evento) => ultimoDiaDoEvento(evento) >= hoje).toSorted(compararEventos);
}

const NOME_DO_MES = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function nomeDoMes(mes: string): string {
  const nome = NOME_DO_MES.format(paraDate(`${mes}-01`));
  return nome.charAt(0).toLocaleUpperCase("pt-BR") + nome.slice(1);
}

const MES_VALIDO = /^\d{4}-(0[1-9]|1[0-2])$/;

export function mesDoEndereco(valor: string | null, hoje: string): string {
  return valor !== null && MES_VALIDO.test(valor) ? valor : mesDe(hoje);
}

export function filtrarEventosPorSecao(eventos: readonly Evento[], secao: string | null): Evento[] {
  if (secao === null) return [...eventos];
  return eventos.filter(({ categorias }) => categorias.includes(secao));
}
