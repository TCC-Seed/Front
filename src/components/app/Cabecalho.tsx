import { Search, Settings } from "lucide-react";
import { Link } from "react-router";
import { CAMINHO_DA_FAQ } from "@/lib/formularios/caminhos";
import { iniciais } from "@/lib/texto/iniciais";

type Props = {
  username: string;
  comFaq?: boolean;
};

export default function Cabecalho({ username, comFaq = false }: Props) {
  return (
    <header className="text-tinta">
      <div className="bg-menta pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-(--breakpoint-sm) grid grid-cols-[1fr_auto_1fr] items-center px-3 pt-2">
          <Link
            to="/app/conta"
            aria-label="Minha conta"
            className="grid size-11 place-items-center justify-self-start rounded-full focus-visible:outline-2 focus-visible:outline-tinta"
          >
            <Settings aria-hidden className="size-8" strokeWidth={2.25} />
          </Link>
          <p className="font-marca text-2xl">Seed</p>
          <div className="flex items-center gap-1 justify-self-end">
            {comFaq && (
              <Link
                to={CAMINHO_DA_FAQ}
                aria-label="Perguntas frequentes"
                className="grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-tinta"
              >
                <Search aria-hidden className="size-7" strokeWidth={2.25} />
              </Link>
            )}
            <span className="grid size-11 place-items-center rounded-full bg-white text-sm font-semibold text-menta-escuro">
              <span aria-hidden>{iniciais(username)}</span>
              <span className="sr-only">Conectado como {username}</span>
            </span>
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
