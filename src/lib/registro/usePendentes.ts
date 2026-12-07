import { useCallback, useRef, useSyncExternalStore } from "react";
import { EVENTO_DOS_PENDENTES, lerTextoDosPendentes, pendentesDoTexto } from "./pendentes";
import type { Pendente } from "./tipos";

const NENHUM: Pendente[] = [];

function acompanharPendentes(aoMudar: () => void) {
  window.addEventListener(EVENTO_DOS_PENDENTES, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO_DOS_PENDENTES, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

export function usePendentes(username: string): Pendente[] {
  const memoria = useRef<{ username: string; texto: string | null; pendentes: Pendente[] }>({
    username,
    texto: null,
    pendentes: NENHUM,
  });

  const lerFoto = useCallback(() => {
    const texto = lerTextoDosPendentes(username);
    const atual = memoria.current;
    if (atual.username === username && atual.texto === texto) return atual.pendentes;
    const pendentes = texto === null ? NENHUM : pendentesDoTexto(texto);
    memoria.current = { username, texto, pendentes };
    return pendentes;
  }, [username]);

  return useSyncExternalStore(acompanharPendentes, lerFoto, () => NENHUM);
}
