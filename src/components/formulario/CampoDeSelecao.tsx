import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import MolduraDoCampo, { CLASSES_DO_CONTROLE } from "./MolduraDoCampo";

type PropsDoCampoDeSelecao = ComponentProps<"select"> & {
  rotulo: string;
  erro?: string;
};

export default function CampoDeSelecao({
  rotulo,
  erro,
  children,
  ...propsDoSelect
}: PropsDoCampoDeSelecao) {
  return (
    <MolduraDoCampo rotulo={rotulo} erro={erro}>
      {(propsDoControle) => (
        <div className="relative">
          <select
            {...propsDoControle}
            className={`${CLASSES_DO_CONTROLE} appearance-none truncate rounded-none pr-9 disabled:text-gray-600`}
            {...propsDoSelect}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-1 size-5 -translate-y-1/2"
          />
        </div>
      )}
    </MolduraDoCampo>
  );
}
