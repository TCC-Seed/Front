import { PREFIXO_API } from "../../../config/proxy-api";
import { api } from "./cliente";

export type Publicacao = {
  id: number;
  titulo: string;
  descricao: string | null;
  dataPublicacao: string;
  categorias: string[];
  imagemVersao?: number | null;
};

export type PedidoDePublicacao = Omit<Publicacao, "id" | "imagemVersao">;

export const CAMINHO_DAS_PUBLICACOES = "/publicacoes";

export function listarPublicacoes(sinal?: AbortSignal) {
  return api<Publicacao[]>(CAMINHO_DAS_PUBLICACOES, { sinal });
}

export function buscarPublicacao(id: number, sinal?: AbortSignal) {
  return api<Publicacao>(`${CAMINHO_DAS_PUBLICACOES}/${id}`, { sinal });
}

export function criarPublicacao(pedido: PedidoDePublicacao) {
  return api<Publicacao>(CAMINHO_DAS_PUBLICACOES, { metodo: "POST", corpo: pedido });
}

export function atualizarPublicacao(id: number, pedido: PedidoDePublicacao) {
  return api<Publicacao>(`${CAMINHO_DAS_PUBLICACOES}/${id}`, { metodo: "PUT", corpo: pedido });
}

export function excluirPublicacao(id: number) {
  return api<void>(`${CAMINHO_DAS_PUBLICACOES}/${id}`, { metodo: "DELETE" });
}

export function enviarImagemDaPublicacao(id: number, imagem: Blob) {
  return api<void>(`${CAMINHO_DAS_PUBLICACOES}/${id}/imagem`, { metodo: "PUT", corpo: imagem });
}

export function removerImagemDaPublicacao(id: number) {
  return api<void>(`${CAMINHO_DAS_PUBLICACOES}/${id}/imagem`, { metodo: "DELETE" });
}

export function enderecoDaImagem({ id, imagemVersao }: Publicacao): string | null {
  if (imagemVersao === undefined || imagemVersao === null) return null;
  return `${PREFIXO_API}${CAMINHO_DAS_PUBLICACOES}/${id}/imagem?v=${imagemVersao}`;
}
