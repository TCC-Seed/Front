import { CircleQuestionMark, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import ConteudoDoFaq from "@/components/faq/ConteudoDoFaq";

export default function PainelDoFaq() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [aberto, setAberto] = useState(false);
  const idDoTitulo = useId();

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    function aoClicar(evento: MouseEvent) {
      const alvo = evento.target as Element;
      if (alvo === elemento || alvo.closest("a")) elemento?.close();
    }
    elemento.addEventListener("click", aoClicar);
    return () => elemento.removeEventListener("click", aoClicar);
  }, []);

  function abrir() {
    setAberto(true);
    dialogo.current?.showModal();
  }

  function fechar() {
    dialogo.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Perguntas frequentes"
        aria-haspopup="dialog"
        onClick={abrir}
        className="grid size-11 place-items-center justify-self-start rounded-full focus-visible:outline-2 focus-visible:outline-tinta"
      >
        <CircleQuestionMark aria-hidden className="size-8" strokeWidth={2.25} />
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={idDoTitulo}
        onClose={() => setAberto(false)}
        className="m-0 h-dvh max-h-none w-[min(22rem,85vw)] max-w-none bg-white p-0 text-tinta shadow-xl backdrop:bg-tinta/50"
      >
        {aberto && (
          <div className="flex min-h-full flex-col gap-6 px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id={idDoTitulo} className="font-titulo text-2xl font-bold">
                Perguntas frequentes
              </h2>
              <button
                type="button"
                aria-label="Fechar"
                onClick={fechar}
                className="grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-tinta"
              >
                <X aria-hidden className="size-7" />
              </button>
            </div>
            <ConteudoDoFaq />
          </div>
        )}
      </dialog>
    </>
  );
}
