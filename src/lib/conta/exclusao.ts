function normalizar(texto: string) {
  return texto.trim().toLocaleLowerCase("pt-BR");
}

export function nomeDaIesConfere(digitado: string, nomeDaIes: string) {
  return normalizar(digitado) !== "" && normalizar(digitado) === normalizar(nomeDaIes);
}

export function avisoDoUltimoFuncionario(nomeDaIes: string, estudantes: number) {
  const inicio = `Você é o único funcionário da ${nomeDaIes}. Excluir sua conta apaga também a instituição`;
  if (estudantes === 0) return `${inicio}.`;
  const contas = estudantes === 1 ? "1 estudante" : `${estudantes} estudantes`;
  return `${inicio} e as contas de ${contas}, com todos os registros.`;
}
