export type CampoDaSecao =
  | "secaoBemEstar"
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

export type Notas = Partial<Record<CampoDaSecao, Nota | null>>;

export type NotasDoRegistro = Record<CampoDaSecao, Nota | null>;

export type RegistroDiarioPedido = NotasDoRegistro & {
  anotacao?: string;
  dataPreenchimento?: string;
};

export type RegistroDiario = NotasDoRegistro & {
  id: number;
  dataPreenchimento: string;
  anotacao?: string;
};

export type PaginaDeRegistros = {
  content: RegistroDiario[];
  totalElements: number;
};

export type Pendente = {
  data: string;
  notas: Notas;
  anotacao: string;
};
