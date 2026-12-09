export const CAMINHO_DA_ESTATISTICA = "/app/estudante/estatistica";
export const CAMINHO_DO_REGISTRO = "/app/estudante/registro";
export const ROTA_DO_DETALHE = "estatistica/registros/:id";

export function caminhoDoDetalhe(id: number): string {
  return `${CAMINHO_DA_ESTATISTICA}/registros/${id}`;
}
