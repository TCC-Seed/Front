export const VERSAO_DO_AVISO = "2026-12-05";

export function versaoPorExtenso(versao: string = VERSAO_DO_AVISO): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${versao}T00:00:00Z`));
}
