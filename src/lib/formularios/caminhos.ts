export const CAMINHO_DOS_FORMULARIOS_DO_ESTUDANTE = "/app/estudante/formularios";
export const CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO = "/app/funcionario/formularios";
export const CAMINHO_DO_NOVO_FORMULARIO = `${CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}/novo`;
export const CAMINHO_DA_FAQ = "/app/estudante/faq";

export const ROTA_DA_FAQ = "faq";
export const ROTA_DA_RESPOSTA = "formularios/:id";
export const ROTA_DO_NOVO_FORMULARIO = "formularios/novo";
export const ROTA_DAS_RESPOSTAS = "formularios/:id";
export const ROTA_DA_EDICAO_DO_FORMULARIO = "formularios/:id/editar";

export function caminhoDaResposta(id: number): string {
  return `${CAMINHO_DOS_FORMULARIOS_DO_ESTUDANTE}/${id}`;
}

export function caminhoDasRespostas(id: number): string {
  return `${CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}/${id}`;
}

export function caminhoDaEdicaoDoFormulario(id: number): string {
  return `${CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}/${id}/editar`;
}

export function chaveDosFormularios(username: string) {
  return ["formularios", username] as const;
}

export function chaveDoFormulario(username: string, id: number) {
  return [...chaveDosFormularios(username), id] as const;
}

export function chaveDasRespostas(username: string, id: number) {
  return [...chaveDoFormulario(username, id), "respostas"] as const;
}
