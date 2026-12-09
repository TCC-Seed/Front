import { useLocation, useOutletContext } from "react-router";
import EstatisticaDaSecao from "@/components/estatistica/EstatisticaDaSecao";
import MeusRegistros from "@/components/estatistica/MeusRegistros";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDiaEMes } from "@/lib/datas/brasilia";

function dataExcluida(estado: unknown): string | null {
  if (typeof estado !== "object" || estado === null) return null;
  const { registroExcluido } = estado as { registroExcluido?: unknown };
  return typeof registroExcluido === "string" ? registroExcluido : null;
}

export default function EstatisticaPage() {
  const { username } = useOutletContext<Sessao>();
  const excluido = dataExcluida(useLocation().state);
  return (
    <section className="flex flex-col gap-8 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Estatística</h1>
      {excluido && (
        <output className="rounded-xl bg-menta/40 px-4 py-3 font-semibold">
          Registro de {formatarDiaEMes(excluido)} excluído.
        </output>
      )}
      <EstatisticaDaSecao username={username} />
      <MeusRegistros username={username} />
    </section>
  );
}
