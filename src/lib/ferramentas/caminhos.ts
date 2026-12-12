export const CAMINHO_DO_PAINEL = "/app/funcionario/painel";
export const CAMINHO_DO_COMUNICADO = `${CAMINHO_DO_PAINEL}/comunicado`;
export const ROTA_DO_COMUNICADO = "painel/comunicado";
export const CAMINHO_DA_CHAVE = "/app/conta/chave";

export function chaveDaChaveDaIes(username: string) {
  return ["ies-privada", username] as const;
}
