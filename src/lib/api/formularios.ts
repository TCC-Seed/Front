import type { TipoDaPergunta } from "@/lib/formularios/escala";
import { api } from "./cliente";
import { buscarTodasAsPaginas, LIMITE_DE_PAGINAS, type Pagina } from "./paginas";

export type SituacaoDaResposta = "nao_respondido" | "incompleto" | "preenchido";

export type ResumoDoFormulario = {
  id: number;
  titulo: string;
  quantidadePerguntas: number;
  statusResposta: SituacaoDaResposta;
  prazo?: string | null;
  encerradoEm?: string | null;
  aceitaRespostas?: boolean;
};

export type Pergunta = { id: number; enunciado: string; tipo?: TipoDaPergunta | null };

export type FormularioPersonalizado = {
  id: number;
  titulo: string;
  perguntas: Pergunta[];
  prazo?: string | null;
  encerradoEm?: string | null;
  aceitaRespostas?: boolean;
};

export type PedidoDeFormulario = {
  titulo: string;
  perguntas: Array<{ enunciado: string; tipo: TipoDaPergunta }>;
  prazo: string | null;
};

export type ItemDaResposta = { idPergunta: number; enunciado: string; resposta: string | null };

export type RespostaDoFormulario = {
  id: number;
  idUsuario: number;
  dataPreenchimento: string;
  preenchida: boolean;
  itens: ItemDaResposta[];
};

export type ItemEnviado = { idPergunta: number; resposta: string };

const DO_FUNCIONARIO = "/funcionario/formularios-personalizados";
const DO_ESTUDANTE = "/estudante/formularios-personalizados";
const TAMANHO_DA_PAGINA = "100";

export async function listarFormulariosDaIes(sinal?: AbortSignal) {
  const { itens } = await buscarTodasAsPaginas<ResumoDoFormulario>(
    DO_FUNCIONARIO,
    { size: TAMANHO_DA_PAGINA },
    sinal,
  );
  return itens;
}

export function buscarFormularioDaIes(id: number, sinal?: AbortSignal) {
  return api<FormularioPersonalizado>(`${DO_FUNCIONARIO}/${id}`, { sinal });
}

export function criarFormulario(pedido: PedidoDeFormulario) {
  return api<FormularioPersonalizado>(DO_FUNCIONARIO, { metodo: "POST", corpo: pedido });
}

export function atualizarFormulario(id: number, pedido: PedidoDeFormulario) {
  return api<FormularioPersonalizado>(`${DO_FUNCIONARIO}/${id}`, { metodo: "PUT", corpo: pedido });
}

export function encerrarFormulario(id: number) {
  return api<FormularioPersonalizado>(`${DO_FUNCIONARIO}/${id}/encerrar`, { metodo: "POST" });
}

export function apagarRespostas(id: number) {
  return api<void>(`${DO_FUNCIONARIO}/${id}/respostas`, { metodo: "DELETE" });
}

export function excluirFormulario(id: number) {
  return api<void>(`${DO_FUNCIONARIO}/${id}`, { metodo: "DELETE" });
}

type PaginaDeRespostas = {
  formulario: FormularioPersonalizado;
  respostas: Pagina<RespostaDoFormulario> & { totalElements: number };
};

function paginaDeRespostas(id: number, page: number, size: string, sinal?: AbortSignal) {
  const consulta = new URLSearchParams({ page: String(page), size });
  return api<PaginaDeRespostas>(`${DO_FUNCIONARIO}/${id}/respostas?${consulta}`, { sinal });
}

export async function respostasDoFormulario(id: number, sinal?: AbortSignal) {
  const primeira = await paginaDeRespostas(id, 0, TAMANHO_DA_PAGINA, sinal);
  const total = Math.min(primeira.respostas.totalPages, LIMITE_DE_PAGINAS);
  const respostas = [...primeira.respostas.content];
  for (let pagina = 1; pagina < total; pagina += 1) {
    const seguinte = await paginaDeRespostas(id, pagina, TAMANHO_DA_PAGINA, sinal);
    respostas.push(...seguinte.respostas.content);
  }
  return { formulario: primeira.formulario, respostas };
}

export function listarFormulariosDoEstudante(sinal?: AbortSignal) {
  return api<ResumoDoFormulario[]>(DO_ESTUDANTE, { sinal });
}

export function buscarFormularioDoEstudante(id: number, sinal?: AbortSignal) {
  return api<FormularioPersonalizado>(`${DO_ESTUDANTE}/${id}`, { sinal });
}

export function minhasRespostas(id: number, sinal?: AbortSignal) {
  return api<RespostaDoFormulario[]>(`${DO_ESTUDANTE}/${id}/respostas`, { sinal });
}

export function enviarResposta(id: number, respostas: ItemEnviado[]) {
  return api<RespostaDoFormulario>(`${DO_ESTUDANTE}/${id}/respostas`, {
    metodo: "POST",
    corpo: { respostas },
  });
}

export function atualizarResposta(id: number, idResposta: number, respostas: ItemEnviado[]) {
  return api<RespostaDoFormulario>(`${DO_ESTUDANTE}/${id}/respostas/${idResposta}`, {
    metodo: "PUT",
    corpo: { respostas },
  });
}
