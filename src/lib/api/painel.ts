import type { Periodo } from "@/lib/painel/periodo";
import type { AnotacaoRecebida, RespostaDoPainel } from "@/lib/painel/resumo";
import { api } from "./cliente";

const CAMINHO_DAS_RESPOSTAS = "/funcionario/formularios-base/respostas";
const CAMINHO_DAS_ANOTACOES = `${CAMINHO_DAS_RESPOSTAS}/anotacoes`;
const TAMANHO_DA_PAGINA = 100;
const PAGINAS_AO_MESMO_TEMPO = 4;

export const LIMITE_DE_PAGINAS = 50;

type Pagina<T> = { content: T[]; totalPages: number };

type Opcoes = { signal?: AbortSignal };

export type DadosDoPainel = {
  respostas: RespostaDoPainel[];
  anotacoes: AnotacaoRecebida[];
  cortado: boolean;
};

function buscarPagina<T>(caminho: string, periodo: Periodo, page: number, signal?: AbortSignal) {
  const consulta = new URLSearchParams({
    ...periodo,
    ordem: "desc",
    page: String(page),
    size: String(TAMANHO_DA_PAGINA),
  });
  return api<Pagina<T>>(`${caminho}?${consulta}`, { sinal: signal });
}

async function buscarTodas<T>(caminho: string, periodo: Periodo, signal?: AbortSignal) {
  const primeira = await buscarPagina<T>(caminho, periodo, 0, signal);
  const total = Math.min(primeira.totalPages, LIMITE_DE_PAGINAS);
  const itens = [...primeira.content];
  for (let inicio = 1; inicio < total; inicio += PAGINAS_AO_MESMO_TEMPO) {
    const fim = Math.min(inicio + PAGINAS_AO_MESMO_TEMPO, total);
    const lote = Array.from({ length: fim - inicio }, (_, deslocamento) =>
      buscarPagina<T>(caminho, periodo, inicio + deslocamento, signal),
    );
    for (const pagina of await Promise.all(lote)) itens.push(...pagina.content);
  }
  return { itens, cortado: primeira.totalPages > LIMITE_DE_PAGINAS };
}

export async function buscarPainel(
  periodo: Periodo,
  { signal }: Opcoes = {},
): Promise<DadosDoPainel> {
  const [respostas, anotacoes] = await Promise.all([
    buscarTodas<RespostaDoPainel>(CAMINHO_DAS_RESPOSTAS, periodo, signal),
    buscarTodas<AnotacaoRecebida>(CAMINHO_DAS_ANOTACOES, periodo, signal),
  ]);
  return {
    respostas: respostas.itens,
    anotacoes: anotacoes.itens,
    cortado: respostas.cortado || anotacoes.cortado,
  };
}
