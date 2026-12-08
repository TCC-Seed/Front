import descricoes from "./descricoes.json";
import type { CampoDaSecao } from "./tipos";

export const DESCRICOES: Readonly<Record<CampoDaSecao, string>> = descricoes;

export type Secao = { campo: CampoDaSecao; rotulo: string; obrigatoria?: true };

export const SECOES = [
  { campo: "secaoBemEstar", rotulo: "Bem-estar geral", obrigatoria: true },
  { campo: "secaoAutoconhecimento", rotulo: "Autoconhecimento" },
  { campo: "secaoHidratacao", rotulo: "Hidratação" },
  { campo: "secaoExercicios", rotulo: "Atividade física" },
  { campo: "secaoAlimentacao", rotulo: "Alimentação" },
  { campo: "secaoAcademia", rotulo: "Bem-estar acadêmico" },
  { campo: "secaoMental", rotulo: "Saúde mental e emocional" },
  { campo: "secaoSocial", rotulo: "Relações sociais" },
  { campo: "secaoSono", rotulo: "Sono e descanso" },
  { campo: "secaoLazer", rotulo: "Lazer e recreação" },
  { campo: "secaoCultura", rotulo: "Cultura e expressão" },
  { campo: "secaoFinanceiro", rotulo: "Bem-estar financeiro" },
  { campo: "secaoAmoroso", rotulo: "Relacionamento amoroso" },
  { campo: "secaoAcess", rotulo: "Acessibilidade e inclusão" },
  { campo: "secaoTrabalho", rotulo: "Bem-estar profissional" },
] as const satisfies readonly Secao[];

export function ehObrigatoria(secao: Secao): boolean {
  return secao.obrigatoria === true;
}
