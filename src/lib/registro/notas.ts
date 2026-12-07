import type { Nota } from "./tipos";

export type DescricaoDaNota = { valor: Nota; nome: string; cor: string };

export const NOTAS = [
  { valor: 1, nome: "Muito ruim", cor: "bg-humor-5" },
  { valor: 2, nome: "Ruim", cor: "bg-humor-4" },
  { valor: 3, nome: "Regular", cor: "bg-humor-3" },
  { valor: 4, nome: "Bom", cor: "bg-humor-2" },
  { valor: 5, nome: "Muito bom", cor: "bg-humor-1" },
] as const satisfies readonly DescricaoDaNota[];
