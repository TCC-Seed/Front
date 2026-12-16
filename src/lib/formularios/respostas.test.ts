import { describe, expect, it } from "vitest";
import type { FormularioPersonalizado, RespostaDoFormulario } from "@/lib/api/formularios";
import {
  itensDoRascunho,
  ordenarParaOEstudante,
  rascunhoDaResposta,
  respostaMaisRecente,
  resumoAnonimo,
} from "./respostas";

const FORMULARIO: FormularioPersonalizado = {
  id: 1,
  titulo: "Semana de provas",
  perguntas: [
    { id: 10, enunciado: "Como foi?" },
    { id: 11, enunciado: "O que ajudaria?" },
  ],
};

function resposta(
  id: number,
  idUsuario: number,
  dataPreenchimento: string,
  textos: Array<string | null>,
): RespostaDoFormulario {
  return {
    id,
    idUsuario,
    dataPreenchimento,
    preenchida: textos.every(Boolean),
    itens: textos.map((texto, posicao) => ({
      idPergunta: 10 + posicao,
      enunciado: "",
      resposta: texto,
    })),
  };
}

describe("resposta do estudante", () => {
  it("usa a tentativa mais recente, pela data e depois pelo id", () => {
    const antiga = resposta(1, 7, "2026-12-01", ["a"]);
    const nova = resposta(2, 7, "2026-12-05", ["b"]);
    const mesmaData = resposta(3, 7, "2026-12-05", ["c"]);
    expect(respostaMaisRecente([antiga, nova, mesmaData])).toBe(mesmaData);
    expect(respostaMaisRecente([])).toBeNull();
  });

  it("monta o rascunho e envia só as perguntas com texto, sem espaços", () => {
    const rascunho = rascunhoDaResposta(resposta(1, 7, "2026-12-01", ["Cansativa", null]));
    expect(rascunho).toEqual({ 10: "Cansativa", 11: "" });
    expect(itensDoRascunho(FORMULARIO, { 10: "  Bem  ", 11: "   " })).toEqual([
      { idPergunta: 10, resposta: "Bem" },
    ]);
  });

  it("põe os que faltam responder primeiro", () => {
    const lista = ordenarParaOEstudante([
      { id: 1, titulo: "A", quantidadePerguntas: 1, statusResposta: "preenchido" },
      { id: 2, titulo: "B", quantidadePerguntas: 1, statusResposta: "incompleto" },
      { id: 3, titulo: "C", quantidadePerguntas: 1, statusResposta: "nao_respondido" },
    ]);
    expect(lista.map(({ titulo }) => titulo)).toEqual(["C", "B", "A"]);
  });
});

describe("resumo anônimo para o funcionário", () => {
  it("com menos de 3 estudantes, só a contagem", () => {
    const resumo = resumoAnonimo(FORMULARIO, [
      resposta(1, 7, "2026-12-01", ["a", "b"]),
      resposta(2, 7, "2026-12-02", ["c", "d"]),
      resposta(3, 8, "2026-12-02", ["e", "f"]),
    ]);
    expect(resumo).toEqual({ estudantes: 2, liberado: false });
  });

  it("com 3 ou mais, as respostas por pergunta, só a mais recente de cada um e sem vazias", () => {
    const resumo = resumoAnonimo(FORMULARIO, [
      resposta(1, 7, "2026-12-01", ["velha", "velha"]),
      resposta(2, 7, "2026-12-02", ["nova", ""]),
      resposta(3, 8, "2026-12-02", ["oito", "oito"]),
      resposta(4, 9, "2026-12-03", ["nove", null]),
    ]);
    if (!resumo.liberado) throw new Error("devia liberar");
    expect(resumo.estudantes).toBe(3);
    expect(resumo.perguntas[0]?.textos.toSorted()).toEqual(["nova", "nove", "oito"]);
    expect(resumo.perguntas[1]?.textos).toEqual(["oito"]);
    expect(JSON.stringify(resumo)).not.toContain("idUsuario");
  });

  it("diz o tipo de cada pergunta, texto quando a API não manda", () => {
    const comEscala: FormularioPersonalizado = {
      ...FORMULARIO,
      perguntas: [
        { id: 10, enunciado: "Como foi?", tipo: "ESCALA" },
        { id: 11, enunciado: "O que ajudaria?" },
      ],
    };
    const resumo = resumoAnonimo(comEscala, [
      resposta(1, 7, "2026-12-01", ["4", "a"]),
      resposta(2, 8, "2026-12-01", ["5", "b"]),
      resposta(3, 9, "2026-12-01", ["2", null]),
    ]);
    if (!resumo.liberado) throw new Error("devia liberar");
    expect(resumo.perguntas.map(({ tipo }) => tipo)).toEqual(["ESCALA", "TEXTO"]);
    expect(resumo.perguntas[0]?.textos.toSorted()).toEqual(["2", "4", "5"]);
  });

  it("a ordem não segue a chegada e é a mesma a cada cálculo", () => {
    const respostas = Array.from({ length: 6 }, (_, posicao) =>
      resposta(posicao + 1, posicao + 1, "2026-12-01", [`r${posicao + 1}`, null]),
    );
    const primeira = resumoAnonimo(FORMULARIO, respostas);
    const segunda = resumoAnonimo(FORMULARIO, respostas.toReversed());
    if (!primeira.liberado || !segunda.liberado) throw new Error("devia liberar");
    expect(primeira.perguntas[0]?.textos).toEqual(segunda.perguntas[0]?.textos);
    expect(primeira.perguntas[0]?.textos).not.toEqual(["r1", "r2", "r3", "r4", "r5", "r6"]);
  });
});
