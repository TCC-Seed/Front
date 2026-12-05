function primeiraLetra(parte: string) {
  return [...parte][0] ?? "";
}

export function iniciais(username: string) {
  const partes = username.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const [primeira = "", ...resto] = partes;
  const ultima = resto.at(-1);
  const letras = ultima
    ? primeiraLetra(primeira) + primeiraLetra(ultima)
    : [...primeira].slice(0, 2).join("");
  return letras.toLocaleUpperCase("pt-BR");
}
