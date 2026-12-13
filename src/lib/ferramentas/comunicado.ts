import type { Comunicado, ResultadoDoComunicado } from "@/lib/api/ferramentas";

export const TAMANHO_MAXIMO_DO_ASSUNTO = 200;
export const TAMANHO_MAXIMO_DA_MENSAGEM = 10_000;

export type ErrosDoComunicado = Partial<Record<keyof Comunicado, string>>;

const NUMERO = new Intl.NumberFormat("pt-BR");

export function validarComunicado({ assunto, corpo }: Comunicado): ErrosDoComunicado {
  const erros: ErrosDoComunicado = {};
  const assuntoLimpo = assunto.trim();
  if (assuntoLimpo === "") erros.assunto = "Informe o assunto.";
  else if (assuntoLimpo.length > TAMANHO_MAXIMO_DO_ASSUNTO) {
    erros.assunto = `Use até ${TAMANHO_MAXIMO_DO_ASSUNTO} caracteres.`;
  } else if (/[\r\n]/.test(assuntoLimpo)) erros.assunto = "O assunto fica numa linha só.";
  if (corpo.trim() === "") erros.corpo = "Escreva a mensagem.";
  else if (corpo.length > TAMANHO_MAXIMO_DA_MENSAGEM) {
    erros.corpo = `Use até ${NUMERO.format(TAMANHO_MAXIMO_DA_MENSAGEM)} caracteres.`;
  }
  return erros;
}

function estudantes(quantidade: number) {
  return `${NUMERO.format(quantidade)} ${quantidade === 1 ? "estudante" : "estudantes"}`;
}

export function textoDoResultado({ destinatarios, enviados, falhas }: ResultadoDoComunicado) {
  if (destinatarios === 0) return "Sua IES ainda não tem estudantes.";
  if (falhas === 0) return `Enviado para ${estudantes(enviados)}.`;
  const emails = falhas === 1 ? "1 e-mail falhou" : `${NUMERO.format(falhas)} e-mails falharam`;
  return `Enviado para ${NUMERO.format(enviados)} de ${estudantes(destinatarios)}. ${emails}.`;
}

export function contador(texto: string) {
  return `${NUMERO.format(texto.length)} de ${NUMERO.format(TAMANHO_MAXIMO_DA_MENSAGEM)}`;
}
