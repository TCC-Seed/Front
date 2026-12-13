import { api } from "./cliente";

export type Comunicado = { assunto: string; corpo: string };

export type ResultadoDoComunicado = { destinatarios: number; enviados: number; falhas: number };

export type IesPrivada = {
  id: number;
  nome: string;
  regiaoAdministrativa: string | null;
  chaveIes: string;
};

export function enviarComunicado(comunicado: Comunicado) {
  return api<ResultadoDoComunicado>("/comunicados", { metodo: "POST", corpo: comunicado });
}

export function buscarChaveDaIes(iesId: number, sinal?: AbortSignal) {
  return api<IesPrivada>(`/IES/${iesId}/privado`, { sinal });
}

export function renovarChaveDaIes(iesId: number) {
  return api<IesPrivada>(`/IES/${iesId}/chave/renovar`, { metodo: "POST" });
}
