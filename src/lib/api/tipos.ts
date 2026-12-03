export type TipoUsuario = "ESTUDANTE" | "FUNCIONARIO";

export type UsuarioResponse = {
  id: number;
  email: string;
  username: string;
  tipo: TipoUsuario;
};

export type LoginRequest = {
  username: string;
  senha: string;
};
