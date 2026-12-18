export type TipoUsuario = "ESTUDANTE" | "FUNCIONARIO";

export type UsuarioResponse = {
  id: number;
  email: string;
  username: string;
  tipo: TipoUsuario;
};

export type Sessao = {
  tipo: TipoUsuario;
  username: string;
};

export type LoginRequest = {
  username: string;
  senha: string;
};

export type CadastroComum = Record<
  "email" | "username" | "senha" | "nome" | "versaoAvisoPrivacidade",
  string
>;

export type EstudanteCadastroRequest = CadastroComum & {
  matricula: string;
  nascimento: string;
  paisOrigem: string;
  iesId: number;
};

export type NovaIes = {
  nome: string;
  regiaoAdministrativa?: string;
};

export type FuncionarioCadastroRequest = CadastroComum & { formacao: string } & (
    | { novaIes: NovaIes }
    | { iesId: number; chaveIes: string }
  );

export type FuncionarioCadastroResponse = UsuarioResponse & { chaveIes: string | null };

export type Genero = "FEMININO" | "MASCULINO" | "OUTRO" | "NAO_INFORMAR";

export type PerfilDoEstudante = {
  id: number;
  email: string;
  username: string;
  nome: string;
  matricula: string;
  nascimento: string;
  genero: Genero | null;
  paisOrigem: string;
  iesId: number;
  lembreteDiario?: boolean;
};

export type PerfilDoFuncionario = {
  id: number;
  email: string;
  username: string;
  nome: string;
  formacao: string;
  iesId: number;
};

export type PerfilDo<T extends TipoUsuario> = T extends "ESTUDANTE"
  ? PerfilDoEstudante
  : PerfilDoFuncionario;

export type ExclusaoDaConta = {
  ultimoFuncionario: boolean;
  estudantes: number;
};

export type Ies = {
  id: number;
  nome: string;
  regiaoAdministrativa: string | null;
};
