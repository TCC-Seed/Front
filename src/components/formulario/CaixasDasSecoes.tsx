import { ChevronDown, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SECOES } from "@/lib/registro/secoes";

type Props = {
  selecionadas: readonly string[];
  erro?: string;
  aoAlternar: (rotulo: string, marcada: boolean) => void;
};

export default function CaixasDasSecoes({ selecionadas, erro, aoAlternar }: Props) {
  const id = useId();
  const idDaLista = `${id}-lista`;
  const idDoErro = `${id}-erro`;
  const [aberta, setAberta] = useState(false);
  const recipiente = useRef<HTMLFieldSetElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberta) return;
    function aoTocar(evento: PointerEvent) {
      if (!recipiente.current?.contains(evento.target as Node)) setAberta(false);
    }
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      setAberta(false);
      botao.current?.focus();
    }
    document.addEventListener("pointerdown", aoTocar);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("pointerdown", aoTocar);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberta]);

  const borda = erro ? "border-red-700" : "border-tinta";

  return (
    <fieldset
      ref={recipiente}
      aria-invalid={erro ? true : undefined}
      aria-describedby={erro ? idDoErro : undefined}
      tabIndex={erro ? -1 : undefined}
      className="flex flex-col"
    >
      <legend className="text-sm font-semibold text-gray-700">Seções</legend>
      <div className={`mt-1 flex flex-col rounded-lg border-2 ${borda}`}>
        {selecionadas.length > 0 && (
          <ul aria-label="Seções escolhidas" className="flex flex-wrap gap-2 px-2 pt-2">
            {selecionadas.map((rotulo) => (
              <li key={rotulo}>
                <button
                  type="button"
                  aria-label={`Tirar ${rotulo}`}
                  onClick={() => aoAlternar(rotulo, false)}
                  className="flex min-h-9 items-center gap-1 rounded-full bg-menta/40 pr-2 pl-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
                >
                  {rotulo}
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          ref={botao}
          type="button"
          aria-expanded={aberta}
          aria-controls={idDaLista}
          onClick={() => setAberta((atual) => !atual)}
          className="flex min-h-11 items-center justify-between gap-2 px-3 text-left text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
        >
          Escolher seções
          <ChevronDown
            aria-hidden
            className={`size-5 shrink-0 transition-transform ${aberta ? "rotate-180" : ""}`}
          />
        </button>
        {aberta && (
          <div
            id={idDaLista}
            className="flex max-h-72 flex-col overflow-y-auto border-t-2 border-tinta/15 px-3 py-1"
          >
            {SECOES.map(({ campo, rotulo }) => (
              <label key={campo} className="flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  name="secoes"
                  value={rotulo}
                  checked={selecionadas.includes(rotulo)}
                  onChange={(evento) => aoAlternar(rotulo, evento.target.checked)}
                  className="size-5 accent-menta-escuro"
                />
                {rotulo}
              </label>
            ))}
          </div>
        )}
      </div>
      {erro && (
        <p id={idDoErro} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
