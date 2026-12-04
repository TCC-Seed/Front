import { useSyncExternalStore } from "react";

function acompanharConexao(aoMudar: () => void) {
  window.addEventListener("online", aoMudar);
  window.addEventListener("offline", aoMudar);
  return () => {
    window.removeEventListener("online", aoMudar);
    window.removeEventListener("offline", aoMudar);
  };
}

export function useConectado() {
  return useSyncExternalStore(
    acompanharConexao,
    () => navigator.onLine,
    () => true,
  );
}
