import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

type PropsDaOpcao = {
  icone: LucideIcon;
  rotulo: string;
  perigo?: boolean;
  children?: ReactNode;
} & ({ para: string; aoTocar?: never } | { aoTocar: () => void; para?: never });

const CLASSES =
  "flex min-h-14 w-full items-center gap-3 px-2 text-left text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta";

export default function OpcaoDaConta({
  icone: Icone,
  rotulo,
  perigo,
  para,
  aoTocar,
  children,
}: PropsDaOpcao) {
  const cor = perigo ? "text-red-700" : "text-tinta";
  const conteudo = (
    <>
      <Icone aria-hidden className="size-6 shrink-0" />
      <span className="flex-1">{rotulo}</span>
      <ChevronRight aria-hidden className="size-5 shrink-0 opacity-60" />
    </>
  );
  return (
    <li>
      {para === undefined ? (
        <button type="button" onClick={aoTocar} className={`${CLASSES} ${cor}`}>
          {conteudo}
        </button>
      ) : (
        <Link to={para} className={`${CLASSES} ${cor}`}>
          {conteudo}
        </Link>
      )}
      {children}
    </li>
  );
}
