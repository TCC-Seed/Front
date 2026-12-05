import { useEffect, useId, useRef } from "react";
import AvisoDePrivacidade from "@/components/privacidade/AvisoDePrivacidade";

type PropsDaJanela = {
  aberta: boolean;
  aoFechar: () => void;
};

export default function JanelaDoAviso({ aberta, aoFechar }: PropsDaJanela) {
  const janela = useRef<HTMLDialogElement>(null);
  const quemAbriu = useRef<HTMLElement | null>(null);
  const idDoTitulo = useId();

  useEffect(() => {
    const elemento = janela.current;
    if (!elemento) return;
    if (aberta && !elemento.open) {
      quemAbriu.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      elemento.showModal();
    }
    if (!aberta && elemento.open) elemento.close();
  }, [aberta]);

  function aoFecharAJanela() {
    quemAbriu.current?.focus();
    quemAbriu.current = null;
    if (aberta) aoFechar();
  }

  return (
    <dialog
      ref={janela}
      aria-labelledby={idDoTitulo}
      onClose={aoFecharAJanela}
      onCancel={(evento) => {
        evento.preventDefault();
        janela.current?.close();
      }}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl bg-white p-0 text-tinta shadow-xl backdrop:bg-tinta/50"
    >
      {aberta && (
        <div className="flex max-h-[85dvh] flex-col">
          <div className="overflow-y-auto overscroll-contain px-6 pt-6 pb-4">
            <AvisoDePrivacidade idDoTitulo={idDoTitulo} Titulo="h2" />
          </div>
          <div className="border-t border-gray-200 px-6 py-3">
            <button
              type="button"
              onClick={() => janela.current?.close()}
              className="min-h-12 w-full rounded-full bg-menta font-titulo text-lg font-bold shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
