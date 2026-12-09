import { formatarDiaEMes } from "@/lib/datas/brasilia";
import { formatarMedia, type PontoDaEvolucao } from "./resumo";

function temMedia(ponto: PontoDaEvolucao | undefined): boolean {
  return ponto !== undefined && ponto.media !== null;
}

export function trechosDaLinha(pontos: readonly PontoDaEvolucao[]): number[][] {
  const trechos: number[][] = [];
  let atual: number[] = [];
  pontos.forEach((ponto, indice) => {
    if (temMedia(ponto)) {
      atual.push(indice);
      return;
    }
    if (atual.length > 0) trechos.push(atual);
    atual = [];
  });
  if (atual.length > 0) trechos.push(atual);
  return trechos;
}

export function pontosIsolados(pontos: readonly PontoDaEvolucao[]): number[] {
  return trechosDaLinha(pontos).flatMap((trecho) => (trecho.length === 1 ? trecho : []));
}

export function intervaloDoPonto({ data, fim }: PontoDaEvolucao): string {
  if (data === fim) return formatarDiaEMes(data);
  return `${formatarDiaEMes(data)} a ${formatarDiaEMes(fim)}`;
}

export const SECAO_DO_PAINEL = "Bem-estar geral";

export type NomeDoGrafico = { titulo: string; complemento: string };

export function nomeDoGrafico(rotulo: string): NomeDoGrafico {
  const minusculo = rotulo.toLocaleLowerCase("pt-BR");
  return {
    titulo: rotulo,
    complemento: rotulo === SECAO_DO_PAINEL ? `do ${minusculo}` : `de ${minusculo}`,
  };
}

function descrever(ponto: PontoDaEvolucao): string {
  const quando =
    ponto.data === ponto.fim
      ? `em ${formatarDiaEMes(ponto.data)}`
      : `na semana de ${intervaloDoPonto(ponto)}`;
  return `${formatarMedia(ponto.media ?? 0)} ${quando}`;
}

export function resumoDoGrafico(
  pontos: readonly PontoDaEvolucao[],
  complemento = nomeDoGrafico(SECAO_DO_PAINEL).complemento,
): string {
  const comMedia = pontos.filter(temMedia);
  const primeiro = comMedia[0];
  const ultimo = comMedia.at(-1);
  if (!primeiro || !ultimo) return `Sem média ${complemento} no período`;
  if (primeiro === ultimo) return `Média ${complemento} de ${descrever(primeiro)}`;
  return `Média ${complemento} de ${descrever(primeiro)} a ${descrever(ultimo)}`;
}
