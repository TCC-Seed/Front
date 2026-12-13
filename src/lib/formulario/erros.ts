export function tirarErros<T extends Partial<Record<string, string>>>(
  erros: T,
  campos: readonly string[],
): T {
  if (!campos.some((campo) => erros[campo] !== undefined)) return erros;
  return Object.fromEntries(
    Object.entries(erros).filter(([campo]) => !campos.includes(campo)),
  ) as T;
}
