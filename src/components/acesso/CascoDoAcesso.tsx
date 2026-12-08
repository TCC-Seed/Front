import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

type PropsDoCasco = {
  voltarPara: string;
  children: ReactNode;
};

export default function CascoDoAcesso({ voltarPara, children }: PropsDoCasco) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-white font-texto text-tinta">
      <div
        aria-hidden
        className="absolute -top-[30vh] -left-[25vw] h-[58vh] w-[115vw] max-w-[44rem] rounded-full bg-menta shadow-md"
      />

      <div className="relative mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-[env(safe-area-inset-top)]">
        <Link
          to={voltarPara}
          className="-ml-2 mt-3 flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-1 font-semibold focus-visible:outline-2 focus-visible:outline-tinta"
        >
          <ChevronLeft aria-hidden className="size-5" />
          Voltar
        </Link>
        <p className="mt-2 text-center font-marca text-3xl">Seed</p>

        <main className="mt-[16vh] flex flex-1 flex-col">{children}</main>
      </div>

      <div aria-hidden className="relative mt-8 h-[16vh] min-h-20 shrink-0">
        <div className="absolute top-0 -right-[15vw] h-[36vh] w-[105vw] max-w-[44rem] rounded-full bg-menta" />
      </div>
    </div>
  );
}
