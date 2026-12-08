import { api } from "./cliente";

type RespostaComMensagem = { message?: string };

export function pedirLinkDeRecuperacao(email: string) {
  return api<RespostaComMensagem>("/auth/forgot-password", {
    metodo: "POST",
    corpo: { email: email.trim() },
  });
}

export function redefinirSenha(token: string, novaSenha: string) {
  return api<RespostaComMensagem>("/auth/reset-password", {
    metodo: "POST",
    corpo: { token, newPassword: novaSenha },
  });
}
