import type { Periodo } from "@/lib/painel/periodo";
import type { RegistroDiario } from "@/lib/registro/tipos";
import { api } from "./cliente";
import { buscarTodasAsPaginas, type Pagina } from "./paginas";

const CAMINHO_DOS_REGISTROS = "/estudante/formularios-base/respostas";

export const REGISTROS_POR_PAGINA = 20;

export async function buscarRegistrosDoPeriodo(periodo: Periodo, sinal?: AbortSignal) {
  const parametros = { ...periodo, ordem: "asc", size: "100" };
  const { itens } = await buscarTodasAsPaginas<RegistroDiario>(
    CAMINHO_DOS_REGISTROS,
    parametros,
    sinal,
  );
  return itens;
}

export function buscarPaginaDeRegistros(pagina: number, sinal?: AbortSignal) {
  const consulta = new URLSearchParams({
    ordem: "desc",
    page: String(pagina),
    size: String(REGISTROS_POR_PAGINA),
  });
  return api<Pagina<RegistroDiario>>(`${CAMINHO_DOS_REGISTROS}?${consulta}`, { sinal });
}

export function buscarRegistro(id: number, sinal?: AbortSignal) {
  return api<RegistroDiario>(`${CAMINHO_DOS_REGISTROS}/${id}`, { sinal });
}

export function excluirRegistro(id: number) {
  return api<void>(`${CAMINHO_DOS_REGISTROS}/${id}`, { metodo: "DELETE" });
}
