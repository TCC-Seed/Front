import { useOutletContext } from "react-router";
import EstatisticaDaSecao from "@/components/estatistica/EstatisticaDaSecao";
import MeusRegistros from "@/components/estatistica/MeusRegistros";
import type { Sessao } from "@/lib/api/tipos";

export default function EstatisticaPage() {
  const { username } = useOutletContext<Sessao>();
  return (
    <section className="flex flex-col gap-8 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Estatística</h1>
      <EstatisticaDaSecao username={username} />
      <MeusRegistros username={username} />
    </section>
  );
}
