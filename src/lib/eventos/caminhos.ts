import type { TipoUsuario } from "@/lib/api/tipos";

export const CAMINHO_DO_CALENDARIO = "/app/estudante/calendario";
export const CAMINHO_DOS_EVENTOS = "/app/funcionario/eventos";
export const CAMINHO_DO_NOVO_EVENTO = `${CAMINHO_DOS_EVENTOS}/novo`;

export const ROTA_DO_EVENTO_DO_ESTUDANTE = "calendario/:id";
export const ROTA_DO_EVENTO_DO_FUNCIONARIO = "eventos/:id";
export const ROTA_DO_NOVO_EVENTO = "eventos/novo";
export const ROTA_DA_EDICAO_DO_EVENTO = "eventos/:id/editar";

export function caminhoDoCalendario(tipo: TipoUsuario, mes?: string): string {
  const base = tipo === "FUNCIONARIO" ? CAMINHO_DOS_EVENTOS : CAMINHO_DO_CALENDARIO;
  return mes ? `${base}?mes=${mes}` : base;
}

export function caminhoDoEvento(tipo: TipoUsuario, id: number): string {
  return `${caminhoDoCalendario(tipo)}/${id}`;
}

export function caminhoDaEdicaoDoEvento(id: number): string {
  return `${CAMINHO_DOS_EVENTOS}/${id}/editar`;
}

export function chaveDosEventos(username: string) {
  return ["eventos", username] as const;
}

export function chaveDoEvento(username: string, id: number) {
  return [...chaveDosEventos(username), id] as const;
}
