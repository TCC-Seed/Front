import { NOTAS } from "@/lib/registro/notas";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao, NotasDoRegistro } from "@/lib/registro/tipos";
import { agrupamentoDe, blocosDoPeriodo, type Agrupamento, type Periodo } from "./periodo";

export const MINIMO_DE_ESTUDANTES = 3;

export type RespostaDoPainel = NotasDoRegistro & {
  id: number;
  token: string;
  dataPreenchimento: string;
};

export type AnotacaoRecebida = {
  id: number;
  token: string;
  dataPreenchimento: string;
  anotacao?: string | null;
};

export type AnotacaoDoPainel = { id: number; data: string; codigo: string; texto: string };

export type MediaDaSecao = {
  campo: CampoDaSecao;
  rotulo: string;
  media: number | null;
  comNota: number;
};

export type PontoDaEvolucao = {
  data: string;
  fim: string;
  media: number | null;
  registros: number;
};

export type ResumoDoPainel = {
  registros: number;
  estudantes: number;
  suficiente: boolean;
  porSecao: MediaDaSecao[];
  agrupamento: Agrupamento;
  evolucao: PontoDaEvolucao[];
};

export function media(valores: readonly number[]): number | null {
  if (valores.length === 0) return null;
  return valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
}

function notasDe(respostas: readonly RespostaDoPainel[], campo: CampoDaSecao): number[] {
  return respostas.flatMap((resposta) => {
    const nota = resposta[campo];
    return typeof nota === "number" ? [nota] : [];
  });
}

export function resumirPainel(
  respostas: readonly RespostaDoPainel[],
  periodo: Periodo,
): ResumoDoPainel {
  const estudantes = new Set(respostas.map(({ token }) => token)).size;

  const [destaque, ...outras] = SECOES.map(({ campo, rotulo }) => {
    const notas = notasDe(respostas, campo);
    return { campo, rotulo, media: media(notas), comNota: notas.length };
  });
  const porSecao = destaque ? [destaque, ...ordenarPorAtencao(outras)] : [];

  const porDia = new Map<string, RespostaDoPainel[]>();
  for (const resposta of respostas) {
    porDia.set(resposta.dataPreenchimento, [
      ...(porDia.get(resposta.dataPreenchimento) ?? []),
      resposta,
    ]);
  }
  const agrupamento = agrupamentoDe(periodo);
  const evolucao = blocosDoPeriodo(periodo, agrupamento).map((dias) => {
    const notas = notasDe(
      dias.flatMap((dia) => porDia.get(dia) ?? []),
      "secaoBemEstar",
    );
    return {
      data: dias[0] ?? periodo.dataInicio,
      fim: dias.at(-1) ?? periodo.dataFim,
      media: media(notas),
      registros: notas.length,
    };
  });

  return {
    registros: respostas.length,
    estudantes,
    suficiente: estudantes >= MINIMO_DE_ESTUDANTES,
    porSecao,
    agrupamento,
    evolucao,
  };
}

export function ordenarPorAtencao(secoes: readonly MediaDaSecao[]): MediaDaSecao[] {
  return secoes.toSorted((a, b) => {
    if (a.media === null || b.media === null)
      return Number(a.media === null) - Number(b.media === null);
    return arredondar(a.media) - arredondar(b.media);
  });
}

function arredondar(valor: number): number {
  return Math.round(valor * 10) / 10;
}

export function formatarMedia(valor: number): string {
  return arredondar(valor).toFixed(1).replace(".", ",");
}

export function descricaoDaMedia(valor: number) {
  const indice = Math.min(Math.max(Math.round(arredondar(valor)), 1), NOTAS.length) - 1;
  return NOTAS[indice] ?? NOTAS[0];
}

export function nomeDaMedia(valor: number): string {
  return descricaoDaMedia(valor).nome;
}

export function codigoCurto(token: string): string {
  return token.replaceAll("-", "").slice(0, 6).toUpperCase();
}

export function anotacoesDoPeriodo(itens: readonly AnotacaoRecebida[]): AnotacaoDoPainel[] {
  return itens.flatMap(({ id, token, dataPreenchimento, anotacao }) => {
    const texto = anotacao?.trim();
    if (!texto) return [];
    return [{ id, data: dataPreenchimento, codigo: codigoCurto(token), texto }];
  });
}
