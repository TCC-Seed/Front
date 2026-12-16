import type { ContagemPorNota } from "@/lib/estatistica/resumo";
import type { Nota } from "@/lib/registro/tipos";

export type TipoDaPergunta = "TEXTO" | "ESCALA";

export const ROTULOS_DOS_TIPOS: Readonly<Record<TipoDaPergunta, string>> = {
  TEXTO: "Texto livre",
  ESCALA: "Escala de 1 a 5",
};

export const TIPOS_DE_PERGUNTA: readonly TipoDaPergunta[] = ["TEXTO", "ESCALA"];

export function tipoDaPergunta(pergunta: { tipo?: TipoDaPergunta | null }): TipoDaPergunta {
  return pergunta.tipo === "ESCALA" ? "ESCALA" : "TEXTO";
}

export function notaDaResposta(texto: string | null | undefined): Nota | null {
  const limpo = texto?.trim() ?? "";
  return /^[1-5]$/.test(limpo) ? (Number(limpo) as Nota) : null;
}

export type ResumoDaEscala = { contagem: ContagemPorNota; avaliadas: number; media: number | null };

export function resumoDaEscala(respostas: readonly string[]): ResumoDaEscala {
  const contagem: ContagemPorNota = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let soma = 0;
  let avaliadas = 0;
  for (const resposta of respostas) {
    const nota = notaDaResposta(resposta);
    if (nota === null) continue;
    contagem[nota] += 1;
    soma += nota;
    avaliadas += 1;
  }
  return { contagem, avaliadas, media: avaliadas === 0 ? null : soma / avaliadas };
}
