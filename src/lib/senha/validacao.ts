const TAMANHO_MAXIMO_DO_EMAIL = 254;
export const TAMANHO_MINIMO_DA_SENHA_NOVA = 8;
export const TAMANHO_MAXIMO_DA_SENHA_NOVA = 72;

export function erroDoEmail(email: string): string | undefined {
  const valor = email.trim();
  if (valor.length > TAMANHO_MAXIMO_DO_EMAIL) {
    return "Informe um e-mail válido.";
  }

  const arroba = valor.indexOf("@");
  const ultimoPonto = valor.lastIndexOf(".");
  let temEspaco = false;
  for (const caractere of valor) {
    if (caractere.trim() === "") {
      temEspaco = true;
      break;
    }
  }
  const formatoValido =
    arroba > 0 &&
    valor.indexOf("@", arroba + 1) === -1 &&
    ultimoPonto > arroba + 1 &&
    valor.length - ultimoPonto - 1 >= 2 &&
    !temEspaco;

  if (!formatoValido) {
    return "Informe um e-mail válido.";
  }
  return undefined;
}

export function erroDaNovaSenha(senha: string): string | undefined {
  if (senha.length < TAMANHO_MINIMO_DA_SENHA_NOVA) {
    return `Use no mínimo ${TAMANHO_MINIMO_DA_SENHA_NOVA} caracteres.`;
  }
  if (senha.length > TAMANHO_MAXIMO_DA_SENHA_NOVA) {
    return `Use até ${TAMANHO_MAXIMO_DA_SENHA_NOVA} caracteres.`;
  }
  return undefined;
}

export function erroDaConfirmacao(senha: string, confirmacao: string): string | undefined {
  return confirmacao === senha ? undefined : "As senhas não conferem.";
}
