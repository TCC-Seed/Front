import { api } from "./cliente";
import { ErroApi, ErroDeRede } from "./erros";
import type { LoginRequest, Sessao, TipoUsuario, UsuarioResponse } from "./tipos";

export const CAMINHO_DO_PERFIL: Record<TipoUsuario, string> = {
  ESTUDANTE: "/estudante",
  FUNCIONARIO: "/funcionario",
};

async function consultarPerfil(tipo: TipoUsuario): Promise<Sessao | null> {
  try {
    const { username } = await api<{ username: string }>(CAMINHO_DO_PERFIL[tipo]);
    return { tipo, username };
  } catch (erro) {
    if (erro instanceof ErroApi && (erro.status === 401 || erro.status === 403)) return null;
    throw erro;
  }
}

export async function descobrirSessao(pista: Sessao | null): Promise<Sessao | null> {
  try {
    if (pista) return await consultarPerfil(pista.tipo);
    return (await consultarPerfil("ESTUDANTE")) ?? (await consultarPerfil("FUNCIONARIO"));
  } catch (erro) {
    if (erro instanceof ErroDeRede) return pista;
    throw erro;
  }
}

export function entrar(dados: LoginRequest) {
  return api<UsuarioResponse>("/auth/login", { metodo: "POST", corpo: dados });
}

export function sair() {
  return api<void>("/auth/logout", { metodo: "POST" });
}
