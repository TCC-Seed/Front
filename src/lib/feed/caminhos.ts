export const CAMINHO_DO_FEED_DO_FUNCIONARIO = "/app/funcionario/feed";
export const CAMINHO_DA_NOVA_PUBLICACAO = `${CAMINHO_DO_FEED_DO_FUNCIONARIO}/nova`;
export const ROTA_DA_NOVA_PUBLICACAO = "feed/nova";
export const ROTA_DA_EDICAO_DA_PUBLICACAO = "feed/:id/editar";

export function caminhoDaEdicao(id: number): string {
  return `${CAMINHO_DO_FEED_DO_FUNCIONARIO}/${id}/editar`;
}

export function chaveDoFeed(username: string) {
  return ["publicacoes", username] as const;
}

export function chaveDaPublicacao(username: string, id: number) {
  return [...chaveDoFeed(username), id] as const;
}
