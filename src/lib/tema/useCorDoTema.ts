import { useEffect } from "react";

export function useCorDoTema(cor: string) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const anterior = meta.content;
    meta.content = cor;
    return () => {
      meta.content = anterior;
    };
  }, [cor]);
}
