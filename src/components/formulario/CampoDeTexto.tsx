import type { ComponentProps, ReactNode } from "react";
import MolduraDoCampo, { CLASSES_DO_CONTROLE } from "./MolduraDoCampo";

type PropsDoCampoDeTexto = ComponentProps<"input"> & {
  rotulo: string;
  erro?: string;
  acessorio?: ReactNode;
};

export default function CampoDeTexto({
  rotulo,
  erro,
  acessorio,
  ...propsDoInput
}: PropsDoCampoDeTexto) {
  return (
    <MolduraDoCampo rotulo={rotulo} erro={erro} acessorio={acessorio}>
      {(propsDoControle) => (
        <input {...propsDoControle} className={CLASSES_DO_CONTROLE} {...propsDoInput} />
      )}
    </MolduraDoCampo>
  );
}
