import { api } from "./cliente";

export type Evento = {
  id: number;
  titulo: string;
  dataInicio: string;
  horaInicio: string | null;
  dataFim: string | null;
  link: string | null;
  descricao: string | null;
  categorias: string[];
  iesIds: number[];
};

export type PedidoDeEvento = Omit<Evento, "id" | "iesIds">;

export const CAMINHO_DOS_EVENTOS = "/eventos";

export function listarEventos(sinal?: AbortSignal) {
  return api<Evento[]>(CAMINHO_DOS_EVENTOS, { sinal });
}

export function buscarEvento(id: number, sinal?: AbortSignal) {
  return api<Evento>(`${CAMINHO_DOS_EVENTOS}/${id}`, { sinal });
}

export function criarEvento(pedido: PedidoDeEvento) {
  return api<Evento>(CAMINHO_DOS_EVENTOS, { metodo: "POST", corpo: pedido });
}

export function atualizarEvento(id: number, pedido: PedidoDeEvento & { iesIds: number[] }) {
  return api<Evento>(`${CAMINHO_DOS_EVENTOS}/${id}`, { metodo: "PUT", corpo: pedido });
}

export function excluirEvento(id: number) {
  return api<void>(`${CAMINHO_DOS_EVENTOS}/${id}`, { metodo: "DELETE" });
}
