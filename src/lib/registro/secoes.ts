import type { CampoDaSecao } from "./tipos";

export type Secao = { campo: CampoDaSecao; rotulo: string };

export const SECOES = [
  { campo: "secaoMental", rotulo: "Saúde mental" },
  { campo: "secaoSono", rotulo: "Sono" },
  { campo: "secaoAlimentacao", rotulo: "Alimentação" },
  { campo: "secaoHidratacao", rotulo: "Hidratação" },
  { campo: "secaoExercicios", rotulo: "Exercícios físicos" },
  { campo: "secaoAcademia", rotulo: "Vida acadêmica" },
  { campo: "secaoTrabalho", rotulo: "Trabalho" },
  { campo: "secaoSocial", rotulo: "Vida social" },
  { campo: "secaoLazer", rotulo: "Lazer" },
  { campo: "secaoCultura", rotulo: "Cultura" },
  { campo: "secaoFinanceiro", rotulo: "Finanças" },
  { campo: "secaoAmoroso", rotulo: "Vida amorosa" },
  { campo: "secaoAcess", rotulo: "Acesso à saúde" },
  { campo: "secaoAutoconhecimento", rotulo: "Autoconhecimento" },
] as const satisfies readonly Secao[];
