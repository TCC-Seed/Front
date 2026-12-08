import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Props = {
  rotulo: string;
  descricao: string;
};

export default function ExplicacaoDaSecao({ rotulo, descricao }: Props) {
  const [aberta, setAberta] = useState(false);
  const area = useRef<HTMLSpanElement>(null);
  const idDaCaixa = useId();

  useEffect(() => {
    if (!aberta) return;
    function aoTocarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && area.current?.contains(evento.target)) return;
      setAberta(false);
    }
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberta(false);
    }
    document.addEventListener("pointerdown", aoTocarFora);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("pointerdown", aoTocarFora);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberta]);

  return (
    <span ref={area} className="inline-flex align-middle">
      <button
        type="button"
        aria-label={`O que é ${rotulo}?`}
        aria-expanded={aberta}
        aria-controls={idDaCaixa}
        onClick={() => setAberta((atual) => !atual)}
        className="-my-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-menta-escuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
      >
        <Info aria-hidden="true" className="size-5" />
      </button>
      <span
        id={idDaCaixa}
        role="note"
        hidden={!aberta}
        className="absolute inset-x-2 top-10 z-10 block rounded-2xl border-2 border-menta bg-white px-4 py-3 font-texto text-sm font-normal text-tinta shadow-lg"
      >
        {descricao}
      </span>
    </span>
  );
}
