const FORMATO_DE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TAMANHO_MAXIMO_DO_EMAIL = 254;
export const TAMANHO_MINIMO_DA_SENHA_NOVA = 8;
export const TAMANHO_MAXIMO_DA_SENHA_NOVA = 72;

export function erroDoEmail(email: string): string | undefined {
  const valor = email.trim();
  if (valor.length > TAMANHO_MAXIMO_DO_EMAIL || !FORMATO_DE_EMAIL.test(valor)) {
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
