import { Link } from "react-router";
import type { TipoUsuario } from "@/lib/api/tipos";
import { telaInicial } from "@/lib/sessao/destino";
import MenuDaConta from "./MenuDaConta";
import PainelDoFaq from "./PainelDoFaq";

type Props = {
  tipo: TipoUsuario;
  username: string;
};

export default function Cabecalho({ tipo, username }: Props) {
  return (
    <header className="relative z-30 text-tinta">
      <div className="bg-menta pt-[env(safe-area-inset-top)]">
        <div className="mx-auto grid max-w-(--breakpoint-sm) grid-cols-[1fr_auto_1fr] items-center px-3 pt-2">
          <div className="justify-self-start">{tipo === "ESTUDANTE" && <PainelDoFaq />}</div>
          <Link
            to={telaInicial(tipo)}
            aria-label="Seed, tela inicial"
            className="rounded-full px-2 font-marca text-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          >
            Seed
          </Link>
          <div className="justify-self-end">
            <MenuDaConta tipo={tipo} username={username} />
          </div>
        </div>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        className="block h-8 w-full text-menta"
      >
        <path d="M0 0H400V14Q220 56 0 10Z" fill="currentColor" />
      </svg>
    </header>
  );
}
