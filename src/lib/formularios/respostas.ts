import type {
  FormularioPersonalizado,
  ItemEnviado,
  RespostaDoFormulario,
  ResumoDoFormulario,
  SituacaoDaResposta,
} from "@/lib/api/formularios";
import { MINIMO_DE_ESTUDANTES } from "@/lib/painel/resumo";
import { tipoDaPergunta, type TipoDaPergunta } from "./escala";

export type RascunhoDasRespostas = Readonly<Record<number, string>>;

function maisNova(a: RespostaDoFormulario, b: RespostaDoFormulario) {
  return b.dataPreenchimento.localeCompare(a.dataPreenchimento) || b.id - a.id;
}

export function respostaMaisRecente(
  respostas: readonly RespostaDoFormulario[],
): RespostaDoFormulario | null {
  return respostas.toSorted(maisNova)[0] ?? null;
}

export function rascunhoDaResposta(resposta: RespostaDoFormulario | null): RascunhoDasRespostas {
  if (resposta === null) return {};
  return Object.fromEntries(
    resposta.itens.map(({ idPergunta, resposta: texto }) => [idPergunta, texto ?? ""]),
  );
}

export function itensDoRascunho(
  formulario: FormularioPersonalizado,
  rascunho: RascunhoDasRespostas,
): ItemEnviado[] {
  return formulario.perguntas.flatMap(({ id }) => {
    const texto = rascunho[id]?.trim() ?? "";
    return texto === "" ? [] : [{ idPergunta: id, resposta: texto }];
  });
}

const PESO_DA_SITUACAO: Readonly<Record<SituacaoDaResposta, number>> = {
  nao_respondido: 0,
  incompleto: 1,
  preenchido: 2,
};

export function ordenarParaOEstudante(
  formularios: readonly ResumoDoFormulario[],
): ResumoDoFormulario[] {
  return formularios.toSorted(
    (a, b) =>
      (PESO_DA_SITUACAO[a.statusResposta] ?? 0) - (PESO_DA_SITUACAO[b.statusResposta] ?? 0) ||
      b.id - a.id,
  );
}

function embaralhamento(id: number): number {
  return Math.imul(id, 2_654_435_761) >>> 0;
}

export type RespostasDaPergunta = {
  idPergunta: number;
  enunciado: string;
  tipo: TipoDaPergunta;
  textos: string[];
};

export type ResumoAnonimo =
  | { estudantes: number; liberado: false }
  | { estudantes: number; liberado: true; perguntas: RespostasDaPergunta[] };

export function resumoAnonimo(
  formulario: FormularioPersonalizado,
  respostas: readonly RespostaDoFormulario[],
): ResumoAnonimo {
  const porEstudante = new Map<number, RespostaDoFormulario>();
  for (const resposta of respostas.toSorted(maisNova)) {
    if (!porEstudante.has(resposta.idUsuario)) porEstudante.set(resposta.idUsuario, resposta);
  }
  const estudantes = porEstudante.size;
  if (estudantes < MINIMO_DE_ESTUDANTES) return { estudantes, liberado: false };
  const escolhidas = [...porEstudante.values()].toSorted(
    (a, b) => embaralhamento(a.id) - embaralhamento(b.id),
  );
  const perguntas = formulario.perguntas.map(({ id, enunciado, tipo }) => ({
    idPergunta: id,
    enunciado,
    tipo: tipoDaPergunta({ tipo }),
    textos: escolhidas.flatMap(({ itens }) => {
      const texto = itens.find((item) => item.idPergunta === id)?.resposta?.trim() ?? "";
      return texto === "" ? [] : [texto];
    }),
  }));
  return { estudantes, liberado: true, perguntas };
}
