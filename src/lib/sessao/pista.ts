import type { Sessao, TipoUsuario } from "@/lib/api/tipos";

export const CHAVE_DA_PISTA = "seed:sessao";

const TIPOS: readonly unknown[] = ["ESTUDANTE", "FUNCIONARIO"] satisfies TipoUsuario[];

function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== "object" || valor === null) return false;
  const { tipo, username } = valor as Record<string, unknown>;
  return TIPOS.includes(tipo) && typeof username === "string" && username !== "";
}

export function lerPista(): Sessao | null {
  try {
    const valor: unknown = JSON.parse(localStorage.getItem(CHAVE_DA_PISTA) ?? "null");
    return ehSessao(valor) ? { tipo: valor.tipo, username: valor.username } : null;
  } catch {
    return null;
  }
}

export function gravarPista({ tipo, username }: Sessao) {
  try {
    localStorage.setItem(CHAVE_DA_PISTA, JSON.stringify({ tipo, username }));
  } catch {
    return;
  }
}

export function apagarPista() {
  try {
    localStorage.removeItem(CHAVE_DA_PISTA);
  } catch {
    return;
  }
}
