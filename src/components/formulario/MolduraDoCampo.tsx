import { useId, type ReactNode } from "react";

export const CLASSES_DO_CONTROLE =
  "min-h-11 w-full border-b-2 border-tinta bg-transparent px-1 text-lg outline-none focus-visible:border-menta-escuro aria-invalid:border-red-700";

export const CLASSES_DA_CAIXA_DE_TEXTO =
  "mt-1 w-full resize-y rounded-lg border-2 border-tinta bg-transparent p-2 text-lg outline-none focus-visible:border-menta-escuro aria-invalid:border-red-700";

type PropsDoControle = {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

type PropsDaMoldura = {
  rotulo: string;
  erro?: string;
  acessorio?: ReactNode;
  children: (propsDoControle: PropsDoControle) => ReactNode;
};

export default function MolduraDoCampo({ rotulo, erro, acessorio, children }: PropsDaMoldura) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  const controle = children({
    id,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": erro ? idDoErro : undefined,
  });
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-sm font-semibold text-gray-700">
        {rotulo}
      </label>
      {acessorio !== undefined ? (
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">{controle}</div>
          {acessorio}
        </div>
      ) : (
        controle
      )}
      {erro && (
        <p id={idDoErro} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  );
}
