export const LIMITE_DA_DESCRICAO = 280;

export type ParteDoTexto = { tipo: "texto" | "link"; conteudo: string };

const ENDERECO = /https?:\/\/[^\s]+/g;
const PONTUACAO_FINAL = ".,;:!?)";

export function partesComLinks(texto: string): ParteDoTexto[] {
  const partes: ParteDoTexto[] = [];
  let resto = 0;
  const acrescentarTexto = (conteudo: string) => {
    if (conteudo !== "") partes.push({ tipo: "texto", conteudo });
  };
  for (const { 0: encontrado, index } of texto.matchAll(ENDERECO)) {
    let fimDoEndereco = encontrado.length;
    while (
      fimDoEndereco > 0 &&
      PONTUACAO_FINAL.includes(encontrado[fimDoEndereco - 1])
    ) {
      fimDoEndereco -= 1;
    }
    const endereco = encontrado.slice(0, fimDoEndereco);
    acrescentarTexto(texto.slice(resto, index));
    partes.push({ tipo: "link", conteudo: endereco });
    resto = index + endereco.length;
  }
  acrescentarTexto(texto.slice(resto));
  return partes;
}

export function cortarDescricao(
  texto: string,
  limite: number = LIMITE_DA_DESCRICAO,
): { texto: string; cortada: boolean } {
  if (texto.length <= limite) return { texto, cortada: false };
  const inicio = texto.slice(0, limite);
  const ultimoEspaco = inicio.lastIndexOf(" ");
  const cortado = ultimoEspaco > 0 ? inicio.slice(0, ultimoEspaco) : inicio;
  return { texto: `${cortado.trimEnd()}…`, cortada: true };
}
