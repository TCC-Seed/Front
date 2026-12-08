import { SECOES, ehObrigatoria } from "./secoes";
import type { CampoDaSecao, Notas, NotasDoRegistro, RegistroDiarioPedido } from "./tipos";

export const MENSAGEM_NOTAS_FALTANDO = "Dê uma nota para o Bem-estar geral.";

function temNota(notas: Notas, campo: CampoDaSecao): boolean {
  return typeof notas[campo] === "number";
}

export function contarRespondidas(notas: Notas): number {
  return SECOES.filter(({ campo }) => temNota(notas, campo)).length;
}

export function primeiraObrigatoriaSemNota(notas: Notas): CampoDaSecao | null {
  return (
    SECOES.find((secao) => ehObrigatoria(secao) && !temNota(notas, secao.campo))?.campo ?? null
  );
}

export function notasDoRegistro(notas: Notas): NotasDoRegistro {
  return Object.fromEntries(
    SECOES.map(({ campo }) => [campo, notas[campo] ?? null]),
  ) as NotasDoRegistro;
}

export function montarPedido(
  notas: Notas,
  anotacao: string,
  dataPreenchimento?: string,
): RegistroDiarioPedido {
  const pedido: RegistroDiarioPedido = notasDoRegistro(notas);
  if (anotacao.trim() !== "") pedido.anotacao = anotacao;
  if (dataPreenchimento !== undefined) pedido.dataPreenchimento = dataPreenchimento;
  return pedido;
}
