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

export type Ies = {
  id: number;
  nome: string;
  regiaoAdministrativa: string | null;
};
