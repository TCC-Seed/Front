import type { Ies } from "@/lib/api/tipos";

function normalizar(texto: string) {
  return texto.normalize("NFD").replaceAll(/\p{M}/gu, "").toLocaleLowerCase("pt-BR").trim();
}

export function rotuloDaIes({ nome, regiaoAdministrativa }: Ies) {
  return regiaoAdministrativa ? `${nome} — ${regiaoAdministrativa}` : nome;
}

export function filtrarIes(lista: readonly Ies[], busca: string): Ies[] {
  const procurado = normalizar(busca);
  if (procurado === "") return [...lista];
  return lista.filter((ies) => normalizar(ies.nome).includes(procurado));
}
