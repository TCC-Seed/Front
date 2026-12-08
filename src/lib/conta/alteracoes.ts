function normalizar(campo: string, valor: string): string {
  const aparado = valor.trim();
  return campo === "email" ? aparado.toLowerCase() : aparado;
}

export function alteracoesDoPerfil<T extends Record<string, string>>(
  original: T,
  editado: T,
): Partial<T> {
  const alteracoes: Partial<T> = {};
  for (const campo of Object.keys(editado) as Array<keyof T & string>) {
    const valor = normalizar(campo, editado[campo]);
    if (campo === "genero" && valor === "") continue;
    if (valor !== normalizar(campo, original[campo])) {
      alteracoes[campo] = valor as T[keyof T & string];
    }
  }
  return alteracoes;
}
