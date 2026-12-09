import type { QueryClient } from "@tanstack/react-query";
import type { Periodo } from "@/lib/painel/periodo";

export function chaveDaEstatistica(username: string, periodo?: Periodo) {
  return periodo === undefined
    ? ["estatistica", username]
    : ["estatistica", username, periodo.dataInicio, periodo.dataFim];
}

export function chaveDosMeusRegistros(username: string) {
  return ["meus-registros", username];
}

export function chaveDoRegistro(username: string, id: number) {
  return ["registro", username, id];
}

export function atualizarHistorico(clienteDeConsultas: QueryClient, username: string) {
  return Promise.all([
    clienteDeConsultas.invalidateQueries({ queryKey: chaveDaEstatistica(username) }),
    clienteDeConsultas.invalidateQueries({ queryKey: chaveDosMeusRegistros(username) }),
  ]);
}
