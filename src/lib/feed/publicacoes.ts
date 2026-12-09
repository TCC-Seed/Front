import type { Publicacao } from "@/lib/api/publicacoes";
import { SECOES } from "@/lib/registro/secoes";

export const TAMANHO_MAXIMO_DO_TITULO = 200;

const ROTULOS_DAS_SECOES: readonly string[] = SECOES.map(({ rotulo }) => rotulo);

export type RascunhoDaPublicacao = { titulo: string; descricao: string; secoes: string[] };
export type ErrosDaPublicacao = Partial<Record<keyof RascunhoDaPublicacao, string>>;

export function ordenarPublicacoes(publicacoes: readonly Publicacao[]): Publicacao[] {
  return publicacoes.toSorted(
    (a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao) || b.id - a.id,
  );
}

export function filtrarPorSecao(
  publicacoes: readonly Publicacao[],
  secao: string | null,
): Publicacao[] {
  if (secao === null) return [...publicacoes];
  return publicacoes.filter(({ categorias }) => categorias.includes(secao));
}

function posicaoDaEtiqueta(categoria: string) {
  const posicao = ROTULOS_DAS_SECOES.indexOf(categoria);
  return posicao === -1 ? ROTULOS_DAS_SECOES.length : posicao;
}

export function etiquetasDaPublicacao(categorias: readonly string[]): string[] {
  return categorias.toSorted((a, b) => posicaoDaEtiqueta(a) - posicaoDaEtiqueta(b));
}

export function validarPublicacao({
  titulo,
  descricao,
  secoes,
}: RascunhoDaPublicacao): ErrosDaPublicacao {
  const erros: ErrosDaPublicacao = {};
  const tituloLimpo = titulo.trim();
  if (tituloLimpo === "") erros.titulo = "Informe o título.";
  else if (tituloLimpo.length > TAMANHO_MAXIMO_DO_TITULO) {
    erros.titulo = `Use até ${TAMANHO_MAXIMO_DO_TITULO} caracteres.`;
  }
  if (descricao.trim() === "") erros.descricao = "Escreva a descrição.";
  if (secoes.length === 0) erros.secoes = "Marque ao menos uma seção.";
  return erros;
}
