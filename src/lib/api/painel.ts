import type { Periodo } from "@/lib/painel/periodo";
import type { AnotacaoRecebida, RespostaDoPainel } from "@/lib/painel/resumo";
import { buscarTodasAsPaginas } from "./paginas";

export { LIMITE_DE_PAGINAS } from "./paginas";

const CAMINHO_DAS_RESPOSTAS = "/funcionario/formularios-base/respostas";
const CAMINHO_DAS_ANOTACOES = `${CAMINHO_DAS_RESPOSTAS}/anotacoes`;
const TAMANHO_DA_PAGINA = "100";

type Opcoes = { signal?: AbortSignal };

export type DadosDoPainel = {
  respostas: RespostaDoPainel[];
  anotacoes: AnotacaoRecebida[];
  cortado: boolean;
};

export async function buscarPainel(
  periodo: Periodo,
  { signal }: Opcoes = {},
): Promise<DadosDoPainel> {
  const parametros = { ...periodo, ordem: "desc", size: TAMANHO_DA_PAGINA };
  const [respostas, anotacoes] = await Promise.all([
    buscarTodasAsPaginas<RespostaDoPainel>(CAMINHO_DAS_RESPOSTAS, parametros, signal),
    buscarTodasAsPaginas<AnotacaoRecebida>(CAMINHO_DAS_ANOTACOES, parametros, signal),
  ]);
  return {
    respostas: respostas.itens,
    anotacoes: anotacoes.itens,
    cortado: respostas.cortado || anotacoes.cortado,
  };
}
