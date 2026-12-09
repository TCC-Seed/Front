import { useId, type RefObject, type SyntheticEvent } from "react";

type Props = {
  dialogo: RefObject<HTMLDialogElement | null>;
  titulo: string;
  texto: string;
  erro?: string;
  enviando: boolean;
  rotuloDoConfirmar: string;
  rotuloEnviando: string;
  perigo?: boolean;
  aoConfirmar: () => void;
  aoFechar: () => void;
};

export default function DialogoDeConfirmacao({
  dialogo,
  titulo,
  texto,
  erro,
  enviando,
  rotuloDoConfirmar,
  rotuloEnviando,
  perigo,
  aoConfirmar,
  aoFechar,
}: Props) {
  const idDoTitulo = useId();

  function aoPedirParaFechar(evento: SyntheticEvent<HTMLDialogElement>) {
    if (enviando) evento.preventDefault();
  }

  const corDoConfirmar = perigo ? "bg-red-700 text-white" : "bg-menta";

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={idDoTitulo}
      onCancel={aoPedirParaFechar}
      onClose={aoFechar}
      className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-2xl bg-white p-6 text-tinta shadow-xl backdrop:bg-tinta/50"
    >
      <h2 id={idDoTitulo} className="text-center font-titulo text-2xl font-bold">
        {titulo}
      </h2>
      <p className="mt-2 text-center">{texto}</p>

      {erro && (
        <p role="alert" className="mt-4 text-center font-semibold text-red-700">
          {erro}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          disabled={enviando}
          className="min-h-12 flex-1 rounded-full border-2 border-tinta font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={aoConfirmar}
          disabled={enviando}
          className={`min-h-12 flex-1 rounded-full font-bold shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70 ${corDoConfirmar}`}
        >
          {enviando ? rotuloEnviando : rotuloDoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
