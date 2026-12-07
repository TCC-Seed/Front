import { useId, type Ref } from "react";

type PropsDaCaixa = {
  marcada: boolean;
  erro?: string;
  ref?: Ref<HTMLInputElement>;
  aoMudar: (marcada: boolean) => void;
  aoSair: () => void;
  aoAbrirOAviso: () => void;
};

export default function CaixaDeAceite({
  marcada,
  erro,
  ref,
  aoMudar,
  aoSair,
  aoAbrirOAviso,
}: PropsDaCaixa) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col">
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={marcada}
          onChange={(evento) => aoMudar(evento.target.checked)}
          onBlur={aoSair}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idDoErro : undefined}
          className="mt-3 size-5 shrink-0 accent-menta-escuro"
        />
        <label htmlFor={id} className="min-h-11 py-2 leading-snug">
          Li e concordo com o{" "}
          <button
            type="button"
            onClick={(evento) => {
              evento.preventDefault();
              aoAbrirOAviso();
            }}
            className="font-semibold text-menta-escuro underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-menta-escuro"
          >
            aviso de privacidade
          </button>
        </label>
      </div>
      {erro && (
        <p id={idDoErro} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  );
}
