import { api } from "./cliente";
import { CAMINHO_DO_PERFIL } from "./sessao";
import type { ExclusaoDaConta, Ies, PerfilDo, TipoUsuario } from "./tipos";

export type AlteracoesDoPerfil = Readonly<Partial<Record<string, string | boolean>>>;

export type TrocaDeSenha = { senhaAtual: string; novaSenha: string };

export function buscarPerfil<T extends TipoUsuario>(tipo: T, sinal?: AbortSignal) {
  return api<PerfilDo<T>>(CAMINHO_DO_PERFIL[tipo], { sinal });
}

export function salvarPerfil<T extends TipoUsuario>(tipo: T, alteracoes: AlteracoesDoPerfil) {
  return api<PerfilDo<T>>(CAMINHO_DO_PERFIL[tipo], { metodo: "PATCH", corpo: alteracoes });
}

export function trocarSenha(tipo: TipoUsuario, troca: TrocaDeSenha) {
  return api<void>(`${CAMINHO_DO_PERFIL[tipo]}/senha`, { metodo: "PATCH", corpo: troca });
}

export function buscarIes(id: number, sinal?: AbortSignal) {
  return api<Ies>(`/IES/${id}`, { sinal });
}

export function consultarExclusao(sinal?: AbortSignal) {
  return api<ExclusaoDaConta>("/funcionario/exclusao", { sinal });
}

export function excluirConta(tipo: TipoUsuario, senhaAtual: string) {
  return api<void>(CAMINHO_DO_PERFIL[tipo], { metodo: "DELETE", corpo: { senhaAtual } });
}
