import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { CAMINHO_DA_CONTA } from "@/lib/conta/caminhos";

type PropsDaTela = {
  titulo: string;
  voltarPara?: string;
  children?: ReactNode;
};

export default function TelaDaConta({
  titulo,
  voltarPara = CAMINHO_DA_CONTA,
  children,
}: PropsDaTela) {
  return (
    <section className="flex flex-col gap-6 pt-2">
      <Link
        to={voltarPara}
        className="-ml-2 flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-1 font-semibold focus-visible:outline-2 focus-visible:outline-tinta"
      >
        <ChevronLeft aria-hidden className="size-5" />
        Voltar
      </Link>
      <h1 className="font-titulo text-2xl font-bold">{titulo}</h1>
      {children}
    </section>
  );
}
