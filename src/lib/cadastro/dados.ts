export type Perfil = "estudante" | "funcionario";

export type ModoDaIes = "nova" | "existente";

export type DadosDoCadastro = Record<
  | "nome"
  | "email"
  | "usuario"
  | "senha"
  | "confirmacao"
  | "matricula"
  | "nascimento"
  | "pais"
  | "ies"
  | "formacao"
  | "nomeDaIes"
  | "regiaoDaIes"
  | "chave",
  string
> & {
  aceite: boolean;
  modoDaIes: ModoDaIes;
};

export type CampoDoCadastro = Exclude<keyof DadosDoCadastro, "modoDaIes">;

export type ErrosDoCadastro = Partial<Record<CampoDoCadastro | "geral", string>>;
