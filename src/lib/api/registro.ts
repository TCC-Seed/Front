import { montarPedido } from "@/lib/registro/validacao";
import type {
  NotasCompletas,
  PaginaDeRegistros,
  RegistroDiario,
  RegistroDiarioPedido,
} from "@/lib/registro/tipos";
import { api } from "./cliente";
import { ErroApi } from "./erros";

const CAMINHO_DOS_REGISTROS = "/estudante/formularios-base/respostas";

export type RegistroDoDia = {
  data: string;
  notas: NotasCompletas;
  anotacao: string;
};

export async function buscarRegistroDoDia(
  data: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<RegistroDiario | null> {
  const consulta = new URLSearchParams({ dataInicio: data, dataFim: data, size: "1" });
  const pagina = await api<PaginaDeRegistros>(`${CAMINHO_DOS_REGISTROS}?${consulta}`, {
    sinal: signal,
  });
  return pagina.content[0] ?? null;
}

export function criarRegistro(pedido: RegistroDiarioPedido) {
  return api<RegistroDiario>(CAMINHO_DOS_REGISTROS, { metodo: "POST", corpo: pedido });
}

export function atualizarRegistro(id: number, pedido: RegistroDiarioPedido) {
  return api<RegistroDiario>(`${CAMINHO_DOS_REGISTROS}/${id}`, { metodo: "PUT", corpo: pedido });
}

export async function salvarRegistroDoDia(
  { data, notas, anotacao }: RegistroDoDia,
  idConhecido?: number,
): Promise<RegistroDiario> {
  const pedido = montarPedido(notas, anotacao);
  if (idConhecido !== undefined) {
    try {
      return await atualizarRegistro(idConhecido, pedido);
    } catch (erro) {
      if (!(erro instanceof ErroApi && erro.status === 404)) throw erro;
    }
  }
  const existente = await buscarRegistroDoDia(data);
  if (existente) return atualizarRegistro(existente.id, pedido);
  return criarRegistro(montarPedido(notas, anotacao, data));
}
