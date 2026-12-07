export type CampoDaSecao =
  | "secaoMental"
  | "secaoSono"
  | "secaoAlimentacao"
  | "secaoHidratacao"
  | "secaoExercicios"
  | "secaoAcademia"
  | "secaoTrabalho"
  | "secaoSocial"
  | "secaoLazer"
  | "secaoCultura"
  | "secaoFinanceiro"
  | "secaoAmoroso"
  | "secaoAcess"
  | "secaoAutoconhecimento";

export type Nota = 1 | 2 | 3 | 4 | 5;

export type Notas = Partial<Record<CampoDaSecao, Nota>>;

export type NotasCompletas = Record<CampoDaSecao, Nota>;

export type RegistroDiarioPedido = NotasCompletas & {
  anotacao?: string;
  dataPreenchimento?: string;
};
