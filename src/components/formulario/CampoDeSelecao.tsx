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
        <select {...propsDoControle} className={CLASSES_DO_CONTROLE} {...propsDoSelect}>
          {children}
        </select>
      )}
    </MolduraDoCampo>
  );
}
