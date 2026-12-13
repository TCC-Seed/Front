import { describe, expect, it } from "vitest";
import { MINIMO_DE_ESTUDANTES } from "@/lib/painel/resumo";
import { SECOES } from "@/lib/registro/secoes";
import { filtrarPerguntas, PERGUNTAS, textoDaPergunta } from "./perguntas";

function titulos(busca: string) {
  return filtrarPerguntas(PERGUNTAS, busca).map(({ pergunta }) => pergunta);
}

function perguntaQueComeca(inicio: string) {
  const encontrada = PERGUNTAS.find(({ pergunta }) => pergunta.startsWith(inicio));
  if (!encontrada) throw new Error(inicio);
  return encontrada;
}

describe("PERGUNTAS", () => {
  it("tem as sete perguntas na ordem do PRD", () => {
    expect(PERGUNTAS.map(({ pergunta }) => pergunta)).toEqual([
      "O que é o Seed?",
      "Como funciona o registro diário?",
      "O que cada seção avalia?",
      "Quem vê os meus registros?",
      "E se eu estiver sem internet?",
      "Como acompanho a minha evolução?",
      "Posso apagar um registro ou a minha conta?",
    ]);
  });

  it("lista as 15 seções com as descrições do Registro", () => {
    const secoes = perguntaQueComeca("O que cada seção").lista ?? [];
    expect(secoes).toHaveLength(SECOES.length);
    expect(secoes[0]?.titulo).toBe("Bem-estar geral");
  });

  it("diz na resposta de privacidade o mínimo de estudantes do painel", () => {
    const texto = textoDaPergunta(perguntaQueComeca("Quem vê"));
    expect(texto).toContain(`${MINIMO_DE_ESTUDANTES} ou mais estudantes`);
  });

  it("aponta para as telas citadas", () => {
    const destinos = PERGUNTAS.flatMap(({ links = [] }) => links.map(({ para }) => para));
    expect(destinos).toEqual(
      expect.arrayContaining([
        "/app/estudante/registro",
        "/app/estudante/estatistica",
        "/app/conta",
      ]),
    );
  });
});

describe("filtrarPerguntas", () => {
  it("devolve todas com a busca vazia ou só com espaços", () => {
    expect(titulos("")).toHaveLength(7);
    expect(titulos("   ")).toHaveLength(7);
  });

  it("ignora maiúsculas e acentos", () => {
    expect(titulos("SONO")).toContain("O que cada seção avalia?");
    expect(titulos("secao")).toContain("O que cada seção avalia?");
  });

  it("procura também no texto das respostas", () => {
    expect(titulos("carinhas")).toContain("Como funciona o registro diário?");
  });

  it("deixa de fora o que não fala do termo", () => {
    expect(titulos("sono")).not.toContain("O que é o Seed?");
  });

  it("devolve vazio quando nada fala do termo", () => {
    expect(titulos("xyzw")).toEqual([]);
  });
});
