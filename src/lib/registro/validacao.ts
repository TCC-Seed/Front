import { SECOES } from "./secoes";
import type { CampoDaSecao, Notas, NotasCompletas, RegistroDiarioPedido } from "./tipos";

export const MENSAGEM_NOTAS_FALTANDO = "Dê uma nota para todas as seções.";

export function contarRespondidas(notas: Notas): number {
  return SECOES.filter(({ campo }) => notas[campo] !== undefined).length;
}

export function primeiraSecaoSemNota(notas: Notas): CampoDaSecao | null {
  return SECOES.find(({ campo }) => notas[campo] === undefined)?.campo ?? null;
}

export function temTodasAsNotas(notas: Notas): notas is NotasCompletas {
  return primeiraSecaoSemNota(notas) === null;
}

export function montarPedido(
  notas: NotasCompletas,
  anotacao: string,
  dataPreenchimento?: string,
): RegistroDiarioPedido {
  const pedido: RegistroDiarioPedido = { ...notas };
  if (anotacao.trim() !== "") pedido.anotacao = anotacao;
  if (dataPreenchimento !== undefined) pedido.dataPreenchimento = dataPreenchimento;
  return pedido;
}
