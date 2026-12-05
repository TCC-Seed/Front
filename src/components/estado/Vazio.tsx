import type { ReactNode } from "react";

type Props = {
  mensagem: string;
  acao?: ReactNode;
};

export default function Vazio({ mensagem, acao }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center text-tinta">
      <p>{mensagem}</p>
      {acao}
    </div>
  );
}
