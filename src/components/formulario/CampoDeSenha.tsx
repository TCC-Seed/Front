import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import MolduraDoCampo, { CLASSES_DO_CONTROLE } from "./MolduraDoCampo";

type PropsDoCampoDeSenha = Omit<ComponentProps<"input">, "type"> & {
  rotulo: string;
  erro?: string;
  rotuloDoOlho?: string;
};

export default function CampoDeSenha({
  rotulo,
  erro,
  rotuloDoOlho = "senha",
  ...propsDoInput
}: PropsDoCampoDeSenha) {
  const [visivel, setVisivel] = useState(false);
  const Icone = visivel ? EyeOff : Eye;
  return (
    <MolduraDoCampo rotulo={rotulo} erro={erro}>
      {(propsDoControle) => (
        <div className="relative">
          <input
            {...propsDoControle}
            className={`${CLASSES_DO_CONTROLE} pr-12`}
            {...propsDoInput}
            type={visivel ? "text" : "password"}
          />
          <button
            type="button"
            aria-pressed={visivel}
            aria-label={`${visivel ? "Ocultar" : "Mostrar"} ${rotuloDoOlho}`}
            onClick={() => setVisivel((atual) => !atual)}
            className="absolute right-0 bottom-0 flex size-11 items-center justify-center rounded-full text-tinta focus-visible:outline-2 focus-visible:outline-menta-escuro"
          >
            <Icone aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </MolduraDoCampo>
  );
}
