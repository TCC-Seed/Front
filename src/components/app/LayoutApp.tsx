import { Outlet, useOutletContext } from "react-router";
import SincronizadorDoRegistro from "@/components/registro/SincronizadorDoRegistro";
import type { Sessao } from "@/lib/api/tipos";
import { COR_DO_TEMA } from "@/lib/tema/cores";
import { useCorDoTema } from "@/lib/tema/useCorDoTema";
import BarraInferior from "./BarraInferior";
import Cabecalho from "./Cabecalho";

export default function LayoutApp() {
  const { tipo, username } = useOutletContext<Sessao>();
  useCorDoTema(COR_DO_TEMA);
  return (
    <div className="flex min-h-dvh flex-col bg-white font-texto text-tinta">
      <Cabecalho username={username} comFaq={tipo === "ESTUDANTE"} />
      {tipo === "ESTUDANTE" && <SincronizadorDoRegistro username={username} />}
      <main className="mx-auto w-full max-w-(--breakpoint-sm) flex-1 px-4 pb-6">
        <Outlet context={{ tipo, username } satisfies Sessao} />
      </main>
      <BarraInferior papel={tipo} />
    </div>
  );
}
