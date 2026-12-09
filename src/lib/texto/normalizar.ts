export function normalizar(texto: string): string {
  return texto.normalize("NFD").replaceAll(/\p{M}/gu, "").toLocaleLowerCase("pt-BR").trim();
}
