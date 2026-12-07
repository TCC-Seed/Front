import type { Nota } from "./tipos";

export type DescricaoDaNota = { valor: Nota; nome: string; cor: string };

export const NOTAS = [
  { valor: 1, nome: "Muito mal", cor: "bg-humor-5" },
  { valor: 2, nome: "Mal", cor: "bg-humor-4" },
  { valor: 3, nome: "Mais ou menos", cor: "bg-humor-3" },
  { valor: 4, nome: "Bem", cor: "bg-humor-2" },
  { valor: 5, nome: "Muito bem", cor: "bg-humor-1" },
] as const satisfies readonly DescricaoDaNota[];
