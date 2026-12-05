import type { ComponentProps } from "react";
import MolduraDoCampo, { CLASSES_DO_CONTROLE } from "./MolduraDoCampo";

type PropsDoCampoDeTexto = ComponentProps<"input"> & {
  rotulo: string;
  erro?: string;
};

export default function CampoDeTexto({ rotulo, erro, ...propsDoInput }: PropsDoCampoDeTexto) {
  return (
    <MolduraDoCampo rotulo={rotulo} erro={erro}>
      {(propsDoControle) => (
        <input {...propsDoControle} className={CLASSES_DO_CONTROLE} {...propsDoInput} />
      )}
    </MolduraDoCampo>
  );
}
