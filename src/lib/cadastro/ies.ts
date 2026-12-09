import type { Ies } from "@/lib/api/tipos";
import { normalizar } from "@/lib/texto/normalizar";

export function rotuloDaIes({ nome, regiaoAdministrativa }: Ies) {
  return regiaoAdministrativa ? `${nome} — ${regiaoAdministrativa}` : nome;
}

export function filtrarIes(lista: readonly Ies[], busca: string): Ies[] {
  const procurado = normalizar(busca);
  if (procurado === "") return [...lista];
  return lista.filter((ies) => normalizar(ies.nome).includes(procurado));
}
